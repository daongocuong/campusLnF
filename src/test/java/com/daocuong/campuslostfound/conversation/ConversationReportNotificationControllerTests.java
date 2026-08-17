package com.daocuong.campuslostfound.conversation;

import com.daocuong.campuslostfound.auth.security.JwtService;
import com.daocuong.campuslostfound.auth.security.UserPrincipal;
import com.daocuong.campuslostfound.category.entity.Category;
import com.daocuong.campuslostfound.category.repository.CategoryRepository;
import com.daocuong.campuslostfound.conversation.entity.Conversation;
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
import com.daocuong.campuslostfound.report.repository.ReportRepository;
import com.daocuong.campuslostfound.user.entity.AccountStatus;
import com.daocuong.campuslostfound.user.entity.Role;
import com.daocuong.campuslostfound.user.entity.User;
import com.daocuong.campuslostfound.user.repository.UserRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.LocalDateTime;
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
class ConversationReportNotificationControllerTests {

    private static final String RAW_PASSWORD = "StrongPassword123!";
    private static final LocalDateTime EVENT_TIME = LocalDateTime.of(2026, 8, 7, 10, 0);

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

    private User userA;
    private User userB;
    private User userC;
    private User staff;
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

        userA = createUser("user-a@university.edu.vn", Role.USER, "USER-A");
        userB = createUser("user-b@university.edu.vn", Role.USER, "USER-B");
        userC = createUser("user-c@university.edu.vn", Role.USER, "USER-C");
        staff = createUser("staff@university.edu.vn", Role.STAFF, "STAFF-A");
        category = createCategory("wallets");
        location = createLocation("Library");
    }

    @Test
    void userStartsConversationWithAnotherUsersVisibleActiveItem_shouldCreateConversation() throws Exception {
        ItemPost item = createItem(userB, PostType.FOUND, ItemStatus.ACTIVE, ModerationStatus.VISIBLE);

        String body = mockMvc.perform(post("/api/items/{itemId}/conversations", item.getId())
                        .header("Authorization", authHeader(userA)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.item.id").value(item.getId()))
                .andExpect(jsonPath("$.data.otherParticipant.id").value(userB.getId()))
                .andExpect(jsonPath("$.data.otherParticipant.email").doesNotExist())
                .andExpect(jsonPath("$.data.otherParticipant.phone").doesNotExist())
                .andReturn()
                .getResponse()
                .getContentAsString();

        assertThat(conversationRepository.count()).isEqualTo(1);
        Conversation savedConversation = conversationRepository.findAll().getFirst();
        assertThat(savedConversation.getUserOne().getId()).isEqualTo(Math.min(userA.getId(), userB.getId()));
        assertThat(savedConversation.getUserTwo().getId()).isEqualTo(Math.max(userA.getId(), userB.getId()));
        assertThat(body).doesNotContain("passwordHash");
        assertThat(body).doesNotContain("user-b@university.edu.vn");

        mockMvc.perform(post("/api/items/{itemId}/conversations", item.getId())
                        .header("Authorization", authHeader(userA)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.item.id").value(item.getId()));

        assertThat(conversationRepository.count()).isEqualTo(1);
    }

    @Test
    void ownerCannotStartConversationWithOwnItem_shouldReturnConflict() throws Exception {
        ItemPost item = createItem(userA, PostType.LOST, ItemStatus.ACTIVE, ModerationStatus.VISIBLE);

        mockMvc.perform(post("/api/items/{itemId}/conversations", item.getId())
                        .header("Authorization", authHeader(userA)))
                .andExpect(status().isConflict());
    }

    @Test
    void hiddenItemCannotStartConversation_shouldReturnConflict() throws Exception {
        ItemPost item = createItem(userB, PostType.FOUND, ItemStatus.ACTIVE, ModerationStatus.HIDDEN);

        mockMvc.perform(post("/api/items/{itemId}/conversations", item.getId())
                        .header("Authorization", authHeader(userA)))
                .andExpect(status().isConflict());
    }

    @Test
    void conversationMessages_shouldRequireMembershipAndCreateRecipientNotification() throws Exception {
        ItemPost item = createItem(userB, PostType.FOUND, ItemStatus.ACTIVE, ModerationStatus.VISIBLE);
        long conversationId = startConversation(item, userA);

        mockMvc.perform(get("/api/conversations/{id}/messages", conversationId)
                        .header("Authorization", authHeader(userC)))
                .andExpect(status().isForbidden());

        mockMvc.perform(post("/api/conversations/{id}/messages", conversationId)
                        .header("Authorization", authHeader(userA))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("content", "Is this wallet still available?"))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.content").value("Is this wallet still available?"))
                .andExpect(jsonPath("$.data.sender.id").value(userA.getId()))
                .andExpect(jsonPath("$.data.sender.email").doesNotExist());

        mockMvc.perform(get("/api/conversations")
                        .header("Authorization", authHeader(userB)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content", hasSize(1)))
                .andExpect(jsonPath("$.data.content[0].id").value(conversationId))
                .andExpect(jsonPath("$.data.content[0].unreadCount").value(1))
                .andExpect(jsonPath("$.data.content[0].lastMessage.content").value("Is this wallet still available?"));

        mockMvc.perform(get("/api/conversations/{id}/messages", conversationId)
                        .header("Authorization", authHeader(userB)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content", hasSize(1)))
                .andExpect(jsonPath("$.data.content[0].content").value("Is this wallet still available?"));

        mockMvc.perform(get("/api/notifications/unread-count")
                        .header("Authorization", authHeader(userB)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.unreadCount").value(1));

        mockMvc.perform(get("/api/notifications")
                        .header("Authorization", authHeader(userB)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").value(1))
                .andExpect(jsonPath("$.data.content[0].notificationType").value("NEW_MESSAGE"))
                .andExpect(jsonPath("$.data.content[0].referenceType").value("CONVERSATION"))
                .andExpect(jsonPath("$.data.content[0].referenceId").value(conversationId));
    }

    @Test
    void userReportsItemAndStaffResolvesReport_shouldNotifyReporter() throws Exception {
        ItemPost item = createItem(userB, PostType.FOUND, ItemStatus.ACTIVE, ModerationStatus.VISIBLE);

        String reportBody = mockMvc.perform(post("/api/items/{itemId}/reports", item.getId())
                        .header("Authorization", authHeader(userA))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "reason", "SPAM",
                                "description", "The post looks suspicious"))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.status").value("OPEN"))
                .andExpect(jsonPath("$.data.reporter.id").value(userA.getId()))
                .andExpect(jsonPath("$.data.reporter.email").doesNotExist())
                .andReturn()
                .getResponse()
                .getContentAsString();
        long reportId = objectMapper.readTree(reportBody).path("data").path("id").asLong();

        mockMvc.perform(patch("/api/staff/reports/{id}/resolve", reportId)
                        .header("Authorization", authHeader(userA)))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/staff/reports")
                        .header("Authorization", authHeader(staff))
                        .param("status", "OPEN"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").value(1))
                .andExpect(jsonPath("$.data.content[0].id").value(reportId));

        mockMvc.perform(patch("/api/staff/reports/{id}/resolve", reportId)
                        .header("Authorization", authHeader(staff)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("RESOLVED"))
                .andExpect(jsonPath("$.data.reviewedBy.id").value(staff.getId()))
                .andExpect(jsonPath("$.data.reviewedAt").isNotEmpty());

        mockMvc.perform(get("/api/notifications")
                        .header("Authorization", authHeader(userA)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").value(1))
                .andExpect(jsonPath("$.data.content[0].notificationType").value("REPORT_STATUS_CHANGED"))
                .andExpect(jsonPath("$.data.content[0].referenceType").value("REPORT"))
                .andExpect(jsonPath("$.data.content[0].referenceId").value(reportId));
    }

    private long startConversation(ItemPost item, User currentUser) throws Exception {
        String body = mockMvc.perform(post("/api/items/{itemId}/conversations", item.getId())
                        .header("Authorization", authHeader(currentUser)))
                .andExpect(status().isCreated())
                .andReturn()
                .getResponse()
                .getContentAsString();
        return objectMapper.readTree(body).path("data").path("id").asLong();
    }

    private ItemPost createItem(
            User owner,
            PostType postType,
            ItemStatus itemStatus,
            ModerationStatus moderationStatus) {
        ItemPost item = new ItemPost();
        item.setPostType(postType);
        item.setItemStatus(itemStatus);
        item.setModerationStatus(moderationStatus);
        item.setTitle("Black Wallet");
        item.setCategory(category);
        item.setColor("black");
        item.setBrand("Generic");
        item.setPublicDescription("Small wallet with a round logo");
        item.setPrivateIdentifyingFeatures("secret marker");
        item.setEventTime(EVENT_TIME);
        item.setCustomUniversityName("Test University");
        item.setLocationDetail(location.getName());
        item.setCreatedBy(owner);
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
