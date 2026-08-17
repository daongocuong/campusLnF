package com.daocuong.campuslostfound.item;

import com.daocuong.campuslostfound.auth.security.JwtService;
import com.daocuong.campuslostfound.auth.security.UserPrincipal;
import com.daocuong.campuslostfound.category.entity.Category;
import com.daocuong.campuslostfound.category.repository.CategoryRepository;
import com.daocuong.campuslostfound.conversation.repository.ConversationRepository;
import com.daocuong.campuslostfound.conversation.repository.MessageRepository;
import com.daocuong.campuslostfound.item.entity.ItemPost;
import com.daocuong.campuslostfound.item.entity.ItemStatus;
import com.daocuong.campuslostfound.item.entity.ModerationStatus;
import com.daocuong.campuslostfound.item.entity.PostType;
import com.daocuong.campuslostfound.item.repository.ItemImageRepository;
import com.daocuong.campuslostfound.item.repository.ItemPostRepository;
import com.daocuong.campuslostfound.location.entity.Location;
import com.daocuong.campuslostfound.location.entity.LocationType;
import com.daocuong.campuslostfound.location.repository.LocationRepository;
import com.daocuong.campuslostfound.notification.repository.NotificationRepository;
import com.daocuong.campuslostfound.report.entity.ReportStatus;
import com.daocuong.campuslostfound.report.repository.ReportRepository;
import com.daocuong.campuslostfound.user.entity.AccountStatus;
import com.daocuong.campuslostfound.user.entity.Role;
import com.daocuong.campuslostfound.user.entity.User;
import com.daocuong.campuslostfound.user.repository.UserRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ResolutionAndReportControllerTests {

    private static final String RAW_PASSWORD = "StrongPassword123!";
    private static final LocalDateTime EVENT_TIME = LocalDateTime.of(2026, 8, 9, 9, 0);

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private LocationRepository locationRepository;

    @Autowired
    private ItemPostRepository itemPostRepository;

    @Autowired
    private ItemImageRepository itemImageRepository;

    @Autowired
    private ConversationRepository conversationRepository;

    @Autowired
    private MessageRepository messageRepository;

    @Autowired
    private ReportRepository reportRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    private User owner;
    private User reporter;
    private User otherReporter;
    private User unrelatedUser;
    private Category category;
    private Location location;

    @BeforeEach
    void setUp() {
        notificationRepository.deleteAllInBatch();
        reportRepository.deleteAllInBatch();
        messageRepository.deleteAllInBatch();
        conversationRepository.deleteAllInBatch();
        itemImageRepository.deleteAllInBatch();
        itemPostRepository.deleteAllInBatch();
        locationRepository.deleteAllInBatch();
        categoryRepository.deleteAllInBatch();
        userRepository.deleteAllInBatch();

        owner = createUser("step7-owner@university.edu.vn", Role.USER, "STEP7-OWNER");
        reporter = createUser("step7-reporter@university.edu.vn", Role.USER, "STEP7-REPORTER");
        otherReporter = createUser("step7-other@university.edu.vn", Role.USER, "STEP7-OTHER");
        unrelatedUser = createUser("step7-unrelated@university.edu.vn", Role.USER, "STEP7-UNRELATED");
        category = createCategory("step7-wallets");
        location = createLocation("Step 7 Library");
    }

    @Test
    void ownerResolvesOpenItemSuccessfully() throws Exception {
        ItemPost item = createItem(owner, PostType.LOST, ItemStatus.ACTIVE);

        mockMvc.perform(patch("/api/items/{id}/resolve", item.getId())
                        .header("Authorization", authHeader(owner)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("RESOLVED"))
                .andExpect(jsonPath("$.data.resolvedAt").isNotEmpty())
                .andExpect(jsonPath("$.data.closedAt").doesNotExist());

        ItemPost resolved = itemPostRepository.findById(item.getId()).orElseThrow();
        assertThat(resolved.getItemStatus()).isEqualTo(ItemStatus.RESOLVED);
        assertThat(resolved.getResolvedAt()).isNotNull();
        assertThat(resolved.getClosedAt()).isNull();
    }

    @Test
    void ownerClosesOpenItemSuccessfully() throws Exception {
        ItemPost item = createItem(owner, PostType.FOUND, ItemStatus.ACTIVE);

        mockMvc.perform(patch("/api/items/{id}/close", item.getId())
                        .header("Authorization", authHeader(owner)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("CLOSED"))
                .andExpect(jsonPath("$.data.closedAt").isNotEmpty())
                .andExpect(jsonPath("$.data.resolvedAt").doesNotExist());

        ItemPost closed = itemPostRepository.findById(item.getId()).orElseThrow();
        assertThat(closed.getItemStatus()).isEqualTo(ItemStatus.CLOSED);
        assertThat(closed.getClosedAt()).isNotNull();
        assertThat(closed.getResolvedAt()).isNull();
    }

    @Test
    void nonOwnerAndMissingItemResolutionActionsReturnExpectedErrors() throws Exception {
        ItemPost item = createItem(owner, PostType.LOST, ItemStatus.ACTIVE);

        mockMvc.perform(patch("/api/items/{id}/resolve", item.getId())
                        .header("Authorization", authHeader(reporter)))
                .andExpect(status().isForbidden());

        mockMvc.perform(patch("/api/items/{id}/close", item.getId())
                        .header("Authorization", authHeader(reporter)))
                .andExpect(status().isForbidden());

        mockMvc.perform(patch("/api/items/{id}/resolve", 999_999L)
                        .header("Authorization", authHeader(owner)))
                .andExpect(status().isNotFound());
    }

    @Test
    void terminalItemsCannotTransitionAgain() throws Exception {
        ItemPost resolvedItem = createItem(owner, PostType.FOUND, ItemStatus.ACTIVE);
        mockMvc.perform(patch("/api/items/{id}/resolve", resolvedItem.getId())
                        .header("Authorization", authHeader(owner)))
                .andExpect(status().isOk());

        mockMvc.perform(patch("/api/items/{id}/resolve", resolvedItem.getId())
                        .header("Authorization", authHeader(owner)))
                .andExpect(status().isConflict());

        mockMvc.perform(patch("/api/items/{id}/close", resolvedItem.getId())
                        .header("Authorization", authHeader(owner)))
                .andExpect(status().isConflict());

        ItemPost closedItem = createItem(owner, PostType.LOST, ItemStatus.ACTIVE);
        mockMvc.perform(patch("/api/items/{id}/close", closedItem.getId())
                        .header("Authorization", authHeader(owner)))
                .andExpect(status().isOk());

        mockMvc.perform(patch("/api/items/{id}/resolve", closedItem.getId())
                        .header("Authorization", authHeader(owner)))
                .andExpect(status().isConflict());

        mockMvc.perform(patch("/api/items/{id}/close", closedItem.getId())
                        .header("Authorization", authHeader(owner)))
                .andExpect(status().isConflict());
    }

    @Test
    void resolvedAndClosedItemsAreExcludedFromDefaultSearchAndActiveMatching() throws Exception {
        ItemPost activeLost = createItem(owner, PostType.LOST, ItemStatus.ACTIVE, "Active Wallet");
        ItemPost resolvedLost = createItem(owner, PostType.LOST, ItemStatus.RESOLVED, "Resolved Wallet");
        ItemPost closedLost = createItem(owner, PostType.LOST, ItemStatus.CLOSED, "Closed Wallet");
        ItemPost activeFound = createItem(reporter, PostType.FOUND, ItemStatus.ACTIVE, "Active Found Wallet");
        ItemPost resolvedFound = createItem(reporter, PostType.FOUND, ItemStatus.RESOLVED, "Resolved Found Wallet");
        ItemPost closedFound = createItem(reporter, PostType.FOUND, ItemStatus.CLOSED, "Closed Found Wallet");

        mockMvc.perform(get("/api/items/search")
                        .header("Authorization", authHeader(owner))
                        .param("keyword", "wallet"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").value(2));

        String matchesBody = mockMvc.perform(get("/api/items/{id}/matches", activeLost.getId())
                        .header("Authorization", authHeader(owner)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").value(1))
                .andReturn()
                .getResponse()
                .getContentAsString();
        List<Long> matchedIds = itemIds(objectMapper.readTree(matchesBody).path("data").path("content"));

        assertThat(matchedIds).containsExactly(activeFound.getId());
        assertThat(matchedIds).doesNotContain(resolvedLost.getId());
        assertThat(matchedIds).doesNotContain(closedLost.getId());
        assertThat(matchedIds).doesNotContain(resolvedFound.getId());
        assertThat(matchedIds).doesNotContain(closedFound.getId());
    }

    @Test
    void oldConversationMessagesRemainReadableButNewMessagesAreRejectedAfterResolvedOrClosed() throws Exception {
        ItemPost resolvedItem = createItem(owner, PostType.FOUND, ItemStatus.ACTIVE);
        long resolvedConversationId = startConversation(resolvedItem, reporter);
        sendMessage(resolvedConversationId, reporter, "Before resolved");
        mockMvc.perform(patch("/api/items/{id}/resolve", resolvedItem.getId())
                        .header("Authorization", authHeader(owner)))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/conversations/{id}/messages", resolvedConversationId)
                        .header("Authorization", authHeader(owner)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content", hasSize(1)))
                .andExpect(jsonPath("$.data.content[0].content").value("Before resolved"));

        mockMvc.perform(post("/api/conversations/{id}/messages", resolvedConversationId)
                        .header("Authorization", authHeader(reporter))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("content", "After resolved"))))
                .andExpect(status().isConflict());

        ItemPost closedItem = createItem(owner, PostType.FOUND, ItemStatus.ACTIVE);
        long closedConversationId = startConversation(closedItem, reporter);
        sendMessage(closedConversationId, reporter, "Before closed");
        mockMvc.perform(patch("/api/items/{id}/close", closedItem.getId())
                        .header("Authorization", authHeader(owner)))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/conversations/{id}/messages", closedConversationId)
                        .header("Authorization", authHeader(reporter)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content", hasSize(1)))
                .andExpect(jsonPath("$.data.content[0].content").value("Before closed"));

        mockMvc.perform(post("/api/conversations/{id}/messages", closedConversationId)
                        .header("Authorization", authHeader(owner))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("content", "After closed"))))
                .andExpect(status().isConflict());
    }

    @Test
    void authenticatedUserCreatesItemReportSuccessfullyWithOpenStatusAndOptionalDescription() throws Exception {
        ItemPost item = createItem(owner, PostType.FOUND, ItemStatus.ACTIVE);

        mockMvc.perform(post("/api/items/{itemId}/reports", item.getId())
                        .header("Authorization", authHeader(reporter))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "reason", "SCAM",
                                "description", "The poster asked for money."))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.itemId").value(item.getId()))
                .andExpect(jsonPath("$.data.itemTitle").value(item.getTitle()))
                .andExpect(jsonPath("$.data.reason").value("SCAM"))
                .andExpect(jsonPath("$.data.description").value("The poster asked for money."))
                .andExpect(jsonPath("$.data.status").value("OPEN"))
                .andExpect(jsonPath("$.data.createdAt").isNotEmpty());

        ItemPost secondItem = createItem(owner, PostType.FOUND, ItemStatus.ACTIVE, "Second Wallet");
        mockMvc.perform(post("/api/items/{itemId}/reports", secondItem.getId())
                        .header("Authorization", authHeader(reporter))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("reason", "SPAM"))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.status").value("OPEN"))
                .andExpect(jsonPath("$.data.description").doesNotExist());

        assertThat(reportRepository.findAll())
                .extracting(report -> report.getStatus())
                .containsOnly(ReportStatus.OPEN);
    }

    @Test
    void invalidReportRequestsReturnExpectedErrors() throws Exception {
        ItemPost item = createItem(owner, PostType.FOUND, ItemStatus.ACTIVE);

        mockMvc.perform(post("/api/items/{itemId}/reports", item.getId())
                        .header("Authorization", authHeader(reporter))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "reason", "SCAM",
                                "description", "x".repeat(1001)))))
                .andExpect(status().isBadRequest());

        mockMvc.perform(post("/api/items/{itemId}/reports", item.getId())
                        .header("Authorization", authHeader(reporter))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("description", "Missing reason"))))
                .andExpect(status().isBadRequest());

        mockMvc.perform(post("/api/items/{itemId}/reports", 999_999L)
                        .header("Authorization", authHeader(reporter))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("reason", "SCAM"))))
                .andExpect(status().isNotFound());

        mockMvc.perform(post("/api/items/{itemId}/reports", item.getId())
                        .header("Authorization", authHeader(owner))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("reason", "SCAM"))))
                .andExpect(status().isForbidden());

        mockMvc.perform(post("/api/items/{itemId}/reports", item.getId())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("reason", "SCAM"))))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void duplicateOpenReportIsRejectedButAnotherUserCanReportSameItem() throws Exception {
        ItemPost item = createItem(owner, PostType.FOUND, ItemStatus.ACTIVE);

        mockMvc.perform(post("/api/items/{itemId}/reports", item.getId())
                        .header("Authorization", authHeader(reporter))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("reason", "DUPLICATE"))))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/items/{itemId}/reports", item.getId())
                        .header("Authorization", authHeader(reporter))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("reason", "MISLEADING_INFORMATION"))))
                .andExpect(status().isConflict());

        mockMvc.perform(post("/api/items/{itemId}/reports", item.getId())
                        .header("Authorization", authHeader(otherReporter))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("reason", "MISLEADING_INFORMATION"))))
                .andExpect(status().isCreated());

        assertThat(reportRepository.count()).isEqualTo(2);
    }

    @Test
    void getMyReportsReturnsOnlyCurrentUsersReportsAndRequiresAuthentication() throws Exception {
        ItemPost ownerItem = createItem(owner, PostType.FOUND, ItemStatus.ACTIVE);
        ItemPost otherItem = createItem(unrelatedUser, PostType.FOUND, ItemStatus.ACTIVE, "Other User Wallet");

        createReport(ownerItem, reporter, "SPAM");
        createReport(otherItem, reporter, "SCAM");
        createReport(ownerItem, otherReporter, "OTHER");

        mockMvc.perform(get("/api/reports/me")
                        .header("Authorization", authHeader(reporter))
                        .param("page", "0")
                        .param("size", "20"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").value(2))
                .andExpect(jsonPath("$.data.content", hasSize(2)))
                .andExpect(jsonPath("$.data.content[0].itemId").value(otherItem.getId()))
                .andExpect(jsonPath("$.data.content[1].itemId").value(ownerItem.getId()));

        mockMvc.perform(get("/api/reports/me"))
                .andExpect(status().isUnauthorized());
    }

    private long startConversation(ItemPost item, User currentUser) throws Exception {
        String body = mockMvc.perform(post("/api/conversations")
                        .header("Authorization", authHeader(currentUser))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("itemId", item.getId()))))
                .andExpect(status().isCreated())
                .andReturn()
                .getResponse()
                .getContentAsString();
        return objectMapper.readTree(body).path("data").path("id").asLong();
    }

    private void sendMessage(long conversationId, User sender, String content) throws Exception {
        mockMvc.perform(post("/api/conversations/{id}/messages", conversationId)
                        .header("Authorization", authHeader(sender))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("content", content))))
                .andExpect(status().isCreated());
    }

    private void createReport(ItemPost item, User currentUser, String reason) throws Exception {
        mockMvc.perform(post("/api/items/{itemId}/reports", item.getId())
                        .header("Authorization", authHeader(currentUser))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("reason", reason))))
                .andExpect(status().isCreated());
    }

    private List<Long> itemIds(JsonNode content) {
        List<Long> itemIds = new ArrayList<>();
        content.forEach(node -> itemIds.add(node.path("itemId").asLong()));
        return itemIds;
    }

    private ItemPost createItem(User itemOwner, PostType postType, ItemStatus itemStatus) {
        return createItem(itemOwner, postType, itemStatus, "Black Wallet");
    }

    private ItemPost createItem(User itemOwner, PostType postType, ItemStatus itemStatus, String title) {
        ItemPost item = new ItemPost();
        item.setPostType(postType);
        item.setItemStatus(itemStatus);
        item.setModerationStatus(ModerationStatus.VISIBLE);
        item.setTitle(title);
        item.setCategory(category);
        item.setColor("black");
        item.setBrand("Generic");
        item.setPublicDescription("Small wallet with a round logo");
        item.setPrivateIdentifyingFeatures("secret marker");
        item.setEventTime(EVENT_TIME);
        item.setCustomUniversityName("Test University");
        item.setLocationDetail(location.getName());
        item.setCreatedBy(itemOwner);
        if (itemStatus == ItemStatus.RESOLVED) {
            item.setResolvedAt(EVENT_TIME.plusHours(1));
        }
        if (itemStatus == ItemStatus.CLOSED) {
            item.setClosedAt(EVENT_TIME.plusHours(1));
        }
        return itemPostRepository.saveAndFlush(item);
    }

    private User createUser(String email, Role role, String campusCode) {
        User user = new User();
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(RAW_PASSWORD));
        user.setFullName("Test User " + campusCode);
        user.setCampusCode(campusCode);
        user.setRole(role);
        user.setAccountStatus(AccountStatus.ACTIVE);
        user.setEmailVerified(true);
        user.setReputationScore(0);
        return userRepository.saveAndFlush(user);
    }

    private Category createCategory(String slug) {
        Category createdCategory = new Category();
        createdCategory.setName("Category " + slug);
        createdCategory.setSlug(slug);
        createdCategory.setDescription("Test category");
        createdCategory.setSortOrder(0);
        createdCategory.setActive(true);
        return categoryRepository.saveAndFlush(createdCategory);
    }

    private Location createLocation(String name) {
        Location createdLocation = new Location();
        createdLocation.setName(name);
        createdLocation.setCode(name.toUpperCase().replace(" ", "-"));
        createdLocation.setLocationType(LocationType.BUILDING);
        createdLocation.setDescription("Test location");
        createdLocation.setActive(true);
        return locationRepository.saveAndFlush(createdLocation);
    }

    private String authHeader(User user) {
        return "Bearer " + jwtService.generateToken(UserPrincipal.from(user));
    }
}
