package com.daocuong.campuslostfound.item;

import com.daocuong.campuslostfound.auth.security.JwtService;
import com.daocuong.campuslostfound.auth.security.UserPrincipal;
import com.daocuong.campuslostfound.category.entity.Category;
import com.daocuong.campuslostfound.category.repository.CategoryRepository;
import com.daocuong.campuslostfound.conversation.repository.ConversationRepository;
import com.daocuong.campuslostfound.conversation.repository.MessageRepository;
import com.daocuong.campuslostfound.item.entity.ItemPost;
import com.daocuong.campuslostfound.item.entity.ItemImage;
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
import com.daocuong.campuslostfound.university.entity.University;
import com.daocuong.campuslostfound.university.repository.UniversityRepository;
import com.daocuong.campuslostfound.user.entity.AccountStatus;
import com.daocuong.campuslostfound.user.entity.Role;
import com.daocuong.campuslostfound.user.entity.User;
import com.daocuong.campuslostfound.user.repository.UserRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ItemSearchAndMatchingControllerTests {

    private static final String RAW_PASSWORD = "StrongPassword123!";
    private static final LocalDateTime BASE_TIME = LocalDateTime.of(2026, 8, 7, 10, 0);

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
    private UniversityRepository universityRepository;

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

    private User user;
    private User otherUser;
    private Category walletCategory;
    private Category electronicsCategory;
    private Location libraryLocation;
    private Location cafeteriaLocation;
    private University libraryUniversity;
    private University cafeteriaUniversity;

    @BeforeEach
    void setUp() {
        notificationRepository.deleteAllInBatch();
        reportRepository.deleteAllInBatch();
        messageRepository.deleteAllInBatch();
        conversationRepository.deleteAllInBatch();
        itemImageRepository.deleteAllInBatch();
        itemPostRepository.deleteAllInBatch();
        universityRepository.deleteAllInBatch();
        locationRepository.deleteAllInBatch();
        categoryRepository.deleteAllInBatch();
        userRepository.deleteAllInBatch();

        user = createUser("search-user@university.edu.vn", Role.USER, "SEARCH-USER");
        otherUser = createUser("search-other@university.edu.vn", Role.USER, "SEARCH-OTHER");
        walletCategory = createCategory("wallets", true);
        electronicsCategory = createCategory("electronics", true);
        libraryUniversity = createUniversity("Dai hoc Thuy Loi", "dai-hoc-thuy-loi", true);
        cafeteriaUniversity = createUniversity("Dai hoc Bach Khoa", "dai-hoc-bach-khoa", true);
        libraryLocation = createLocation("Library", LocationType.BUILDING, null, true);
        cafeteriaLocation = createLocation("Cafeteria", LocationType.BUILDING, null, true);
    }

    @Test
    void searchAll_shouldReturnPageShapeAndAvoidSensitiveFields() throws Exception {
        createItem(PostType.FOUND, ItemStatus.ACTIVE, electronicsCategory, cafeteriaLocation, "Phone", BASE_TIME);
        ItemPost itemWithImage = createItem(
                PostType.LOST,
                ItemStatus.ACTIVE,
                walletCategory,
                libraryLocation,
                "Black Wallet",
                BASE_TIME.plusMinutes(1));
        createPrimaryImage(itemWithImage, "/uploads/items/black-wallet.jpg");

        String body = mockMvc.perform(get("/api/items/search")
                        .header("Authorization", authHeader(user))
                        .param("page", "0")
                        .param("size", "20"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content", hasSize(2)))
                .andExpect(jsonPath("$.data.page").value(0))
                .andExpect(jsonPath("$.data.size").value(20))
                .andExpect(jsonPath("$.data.totalElements").value(2))
                .andExpect(jsonPath("$.data.totalPages").value(1))
                .andExpect(jsonPath("$.data.content[0].author.id").value(user.getId()))
                .andExpect(jsonPath("$.data.content[0].author.fullName").value("Test User"))
                .andExpect(jsonPath("$.data.content[0].author.email").doesNotExist())
                .andExpect(jsonPath("$.data.content[0].author.campusCode").doesNotExist())
                .andExpect(jsonPath("$.data.content[0].primaryImageUrl").value("/uploads/items/black-wallet.jpg"))
                .andExpect(jsonPath("$.data.content[0].privateIdentifyingFeatures").doesNotExist())
                .andExpect(jsonPath("$.data.content[0].createdBy").doesNotExist())
                .andReturn()
                .getResponse()
                .getContentAsString();

        assertThat(body).doesNotContain("password");
        assertThat(body).doesNotContain("passwordHash");
        assertThat(body).doesNotContain("campusCode");
        assertThat(body).doesNotContain("secret marker");
    }

    @Test
    void searchByCategory_shouldReturnOnlyMatchingCategory() throws Exception {
        createItem(PostType.LOST, ItemStatus.ACTIVE, walletCategory, libraryLocation, "Black Wallet", BASE_TIME);
        createItem(PostType.FOUND, ItemStatus.ACTIVE, electronicsCategory, libraryLocation, "Phone", BASE_TIME);

        mockMvc.perform(get("/api/items/search")
                        .header("Authorization", authHeader(user))
                        .param("categoryId", walletCategory.getId().toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").value(1))
                .andExpect(jsonPath("$.data.content[0].category.id").value(walletCategory.getId()));
    }

    @Test
    void searchByUniversityId_shouldReturnOnlyItemsInThatUniversity() throws Exception {
        createItem(PostType.LOST, ItemStatus.ACTIVE, walletCategory, libraryLocation, "Black Wallet", BASE_TIME);
        createItem(PostType.FOUND, ItemStatus.ACTIVE, walletCategory, cafeteriaLocation, "Wallet", BASE_TIME);

        mockMvc.perform(get("/api/items/search")
                        .header("Authorization", authHeader(user))
                        .param("universityId", libraryUniversity.getId().toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").value(1))
                .andExpect(jsonPath("$.data.content[0].university.id").value(libraryUniversity.getId()))
                .andExpect(jsonPath("$.data.content[0].locationDetail").value("Library"));
    }

    @Test
    void searchByPostTypeAndStatus_shouldFilterCorrectly() throws Exception {
        createItem(PostType.LOST, ItemStatus.ACTIVE, walletCategory, libraryLocation, "Lost Wallet", BASE_TIME);
        createItem(PostType.FOUND, ItemStatus.ACTIVE, walletCategory, libraryLocation, "Found Wallet", BASE_TIME);
        createItem(PostType.FOUND, ItemStatus.CLOSED, walletCategory, libraryLocation, "Closed Wallet", BASE_TIME);

        mockMvc.perform(get("/api/items/search")
                        .header("Authorization", authHeader(user))
                        .param("postType", "FOUND")
                        .param("status", "ACTIVE"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").value(1))
                .andExpect(jsonPath("$.data.content[0].postType").value("FOUND"))
                .andExpect(jsonPath("$.data.content[0].status").value("ACTIVE"));
    }

    @Test
    void searchByKeyword_shouldSearchCaseInsensitively() throws Exception {
        createItem(PostType.LOST, ItemStatus.ACTIVE, walletCategory, libraryLocation, "Black Wallet", BASE_TIME);
        createItem(PostType.FOUND, ItemStatus.ACTIVE, electronicsCategory, libraryLocation,
                "Umbrella", BASE_TIME, "blue", "rain cover", "Generic");

        mockMvc.perform(get("/api/items/search")
                        .header("Authorization", authHeader(user))
                        .param("keyword", "WALLET"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").value(1))
                .andExpect(jsonPath("$.data.content[0].title").value("Black Wallet"));
    }

    @Test
    void searchByDateRange_shouldIncludeWholeToDate() throws Exception {
        createItem(PostType.LOST, ItemStatus.ACTIVE, walletCategory, libraryLocation,
                "Start Day Wallet", LocalDateTime.of(2026, 8, 1, 0, 0));
        createItem(PostType.FOUND, ItemStatus.ACTIVE, walletCategory, libraryLocation,
                "End Day Wallet", LocalDateTime.of(2026, 8, 7, 15, 30));
        createItem(PostType.FOUND, ItemStatus.ACTIVE, walletCategory, libraryLocation,
                "Next Day Wallet", LocalDateTime.of(2026, 8, 8, 0, 0));

        mockMvc.perform(get("/api/items/search")
                        .header("Authorization", authHeader(user))
                        .param("fromDate", "2026-08-01")
                        .param("toDate", "2026-08-07"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").value(2));
    }

    @Test
    void combinedSearch_shouldApplyAllFilters() throws Exception {
        createItem(PostType.FOUND, ItemStatus.ACTIVE, walletCategory, libraryLocation,
                "Black Wallet", BASE_TIME);
        createItem(PostType.FOUND, ItemStatus.ACTIVE, walletCategory, cafeteriaLocation,
                "Black Wallet", BASE_TIME);
        createItem(PostType.LOST, ItemStatus.ACTIVE, walletCategory, libraryLocation,
                "Black Wallet", BASE_TIME);

        mockMvc.perform(get("/api/items/search")
                        .header("Authorization", authHeader(user))
                        .param("keyword", "wallet")
                        .param("postType", "FOUND")
                        .param("categoryId", walletCategory.getId().toString())
                        .param("universityId", libraryUniversity.getId().toString())
                        .param("status", "ACTIVE")
                        .param("fromDate", "2026-08-07")
                        .param("toDate", "2026-08-07")
                        .param("page", "0")
                        .param("size", "20"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").value(1))
                .andExpect(jsonPath("$.data.content[0].postType").value("FOUND"))
                .andExpect(jsonPath("$.data.content[0].category.id").value(walletCategory.getId()))
                .andExpect(jsonPath("$.data.content[0].university.id").value(libraryUniversity.getId()))
                .andExpect(jsonPath("$.data.content[0].locationDetail").value(libraryLocation.getName()));
    }

    @Test
    void searchPagination_shouldLimitContentAndExposeTotals() throws Exception {
        for (int index = 0; index < 30; index++) {
            createItem(PostType.LOST, ItemStatus.ACTIVE, walletCategory, libraryLocation,
                    "Wallet " + index, BASE_TIME.plusMinutes(index));
        }

        mockMvc.perform(get("/api/items/search")
                        .header("Authorization", authHeader(user))
                        .param("page", "0")
                        .param("size", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content", hasSize(10)))
                .andExpect(jsonPath("$.data.totalElements").value(30))
                .andExpect(jsonPath("$.data.totalPages").value(3))
                .andExpect(jsonPath("$.data.page").value(0))
                .andExpect(jsonPath("$.data.size").value(10));
    }

    @Test
    void search_shouldExcludeHiddenItems() throws Exception {
        createItem(PostType.LOST, ItemStatus.ACTIVE, walletCategory, libraryLocation, "Visible Wallet", BASE_TIME);
        ItemPost hiddenItem = createItem(
                PostType.LOST,
                ItemStatus.ACTIVE,
                walletCategory,
                libraryLocation,
                "Hidden Wallet",
                BASE_TIME.plusMinutes(1));
        hiddenItem.setModerationStatus(ModerationStatus.HIDDEN);
        itemPostRepository.saveAndFlush(hiddenItem);

        mockMvc.perform(get("/api/items/search")
                        .header("Authorization", authHeader(user))
                        .param("keyword", "wallet"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").value(1))
                .andExpect(jsonPath("$.data.content[0].title").value("Visible Wallet"));
    }

    @Test
    void searchInvalidParameters_shouldReturnBadRequest() throws Exception {
        mockMvc.perform(get("/api/items/search")
                        .header("Authorization", authHeader(user))
                        .param("fromDate", "2026-08-08")
                        .param("toDate", "2026-08-07"))
                .andExpect(status().isBadRequest());

        mockMvc.perform(get("/api/items/search")
                        .header("Authorization", authHeader(user))
                        .param("postType", "MISSING"))
                .andExpect(status().isBadRequest());

        mockMvc.perform(get("/api/items/search")
                        .header("Authorization", authHeader(user))
                        .param("size", "5000"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void lostItem_shouldOnlyMatchFoundItems() throws Exception {
        ItemPost source = createItem(PostType.LOST, ItemStatus.ACTIVE, walletCategory, libraryLocation,
                "Black Wallet", BASE_TIME);
        ItemPost lostCandidate = createItem(PostType.LOST, ItemStatus.ACTIVE, walletCategory, libraryLocation,
                "Lost Black Wallet", BASE_TIME.plusMinutes(5));
        ItemPost foundCandidate = createItem(PostType.FOUND, ItemStatus.ACTIVE, walletCategory, libraryLocation,
                "Found Black Wallet", BASE_TIME.plusMinutes(10));

        JsonNode content = getMatches(source).path("data").path("content");

        assertThat(ids(content)).contains(foundCandidate.getId());
        assertThat(ids(content)).doesNotContain(lostCandidate.getId());
        assertThat(postTypes(content)).containsOnly("FOUND");
    }

    @Test
    void foundItem_shouldOnlyMatchLostItems() throws Exception {
        ItemPost source = createItem(PostType.FOUND, ItemStatus.ACTIVE, walletCategory, libraryLocation,
                "Found Black Wallet", BASE_TIME);
        ItemPost lostCandidate = createItem(PostType.LOST, ItemStatus.ACTIVE, walletCategory, libraryLocation,
                "Lost Black Wallet", BASE_TIME.plusMinutes(10));
        ItemPost foundCandidate = createItem(PostType.FOUND, ItemStatus.ACTIVE, walletCategory, libraryLocation,
                "Another Found Wallet", BASE_TIME.plusMinutes(5));

        JsonNode content = getMatches(source).path("data").path("content");

        assertThat(ids(content)).contains(lostCandidate.getId());
        assertThat(ids(content)).doesNotContain(foundCandidate.getId());
        assertThat(postTypes(content)).containsOnly("LOST");
    }

    @Test
    void matches_shouldReturnScoreBreakdownRangeAndExcludeSource() throws Exception {
        ItemPost source = createItem(PostType.LOST, ItemStatus.ACTIVE, walletCategory, libraryLocation,
                "Black leather wallet", BASE_TIME);
        ItemPost candidate = createItem(PostType.FOUND, ItemStatus.ACTIVE, walletCategory, libraryLocation,
                "Found black leather wallet", BASE_TIME.plusMinutes(20));
        createPrimaryImage(candidate, "/uploads/items/found-wallet.jpg");

        JsonNode response = getMatches(source);
        JsonNode content = response.path("data").path("content");

        assertThat(ids(content)).contains(candidate.getId());
        assertThat(ids(content)).doesNotContain(source.getId());
        assertThat(content.get(0).path("matchScore").asInt()).isBetween(0, 100);
        assertThat(content.get(0).path("scoreBreakdown").path("categoryScore").asInt()).isEqualTo(30);
        assertThat(content.get(0).path("scoreBreakdown").path("locationScore").asInt()).isEqualTo(20);
        assertThat(content.get(0).path("author").path("id").asLong()).isEqualTo(user.getId());
        assertThat(content.get(0).path("author").path("fullName").asText()).isEqualTo("Test User");
        assertThat(content.get(0).path("primaryImageUrl").asText()).isEqualTo("/uploads/items/found-wallet.jpg");

        String body = objectMapper.writeValueAsString(response);
        assertThat(body).doesNotContain("privateIdentifyingFeatures");
        assertThat(body).doesNotContain("password");
        assertThat(body).doesNotContain("campusCode");
    }

    @Test
    void matches_shouldSortByScoreDescending() throws Exception {
        ItemPost source = createItem(PostType.LOST, ItemStatus.ACTIVE, walletCategory, libraryLocation,
                "Black leather wallet", BASE_TIME);
        ItemPost lowScore = createItem(PostType.FOUND, ItemStatus.ACTIVE, electronicsCategory, cafeteriaLocation,
                "Phone charger", BASE_TIME.plusDays(9), "white", "usb cable", "Generic");
        ItemPost highScore = createItem(PostType.FOUND, ItemStatus.ACTIVE, walletCategory, libraryLocation,
                "Black leather wallet", BASE_TIME.plusMinutes(20), "black", "small wallet with logo", "Generic");
        ItemPost middleScore = createItem(PostType.FOUND, ItemStatus.ACTIVE, walletCategory, cafeteriaLocation,
                "Brown wallet", BASE_TIME.plusHours(4), "brown", "wallet near desk", "Generic");

        JsonNode content = getMatches(source).path("data").path("content");
        List<Integer> scores = scores(content);

        assertThat(ids(content)).containsExactly(highScore.getId(), middleScore.getId(), lowScore.getId());
        assertThat(scores).isSortedAccordingTo(ComparatorReverseInteger.INSTANCE);
    }

    @Test
    void matches_shouldExcludeHiddenCandidates() throws Exception {
        ItemPost source = createItem(PostType.LOST, ItemStatus.ACTIVE, walletCategory, libraryLocation,
                "Black leather wallet", BASE_TIME);
        ItemPost visibleCandidate = createItem(PostType.FOUND, ItemStatus.ACTIVE, walletCategory, libraryLocation,
                "Visible black wallet", BASE_TIME.plusMinutes(10));
        ItemPost hiddenCandidate = createItem(PostType.FOUND, ItemStatus.ACTIVE, walletCategory, libraryLocation,
                "Hidden black wallet", BASE_TIME.plusMinutes(5));
        hiddenCandidate.setModerationStatus(ModerationStatus.HIDDEN);
        itemPostRepository.saveAndFlush(hiddenCandidate);

        JsonNode content = getMatches(source).path("data").path("content");

        assertThat(ids(content)).contains(visibleCandidate.getId());
        assertThat(ids(content)).doesNotContain(hiddenCandidate.getId());
    }

    @Test
    void matches_shouldExcludeResolvedCandidatesAndNotChangeItemStatus() throws Exception {
        ItemPost source = createItem(PostType.LOST, ItemStatus.ACTIVE, walletCategory, libraryLocation,
                "Black leather wallet", BASE_TIME);
        ItemPost activeCandidate = createItem(PostType.FOUND, ItemStatus.ACTIVE, walletCategory, libraryLocation,
                "Active black wallet", BASE_TIME.plusMinutes(10));
        ItemPost resolvedCandidate = createItem(PostType.FOUND, ItemStatus.RESOLVED, walletCategory, libraryLocation,
                "Resolved black wallet", BASE_TIME.plusMinutes(5));

        JsonNode content = getMatches(source).path("data").path("content");

        assertThat(ids(content)).contains(activeCandidate.getId());
        assertThat(ids(content)).doesNotContain(resolvedCandidate.getId());
        assertThat(itemPostRepository.findById(source.getId()).orElseThrow().getStatus())
                .isEqualTo(ItemStatus.ACTIVE);
        assertThat(itemPostRepository.findById(activeCandidate.getId()).orElseThrow().getStatus())
                .isEqualTo(ItemStatus.ACTIVE);
        assertThat(itemPostRepository.findById(resolvedCandidate.getId()).orElseThrow().getStatus())
                .isEqualTo(ItemStatus.RESOLVED);
    }

    @Test
    void resolvedSource_shouldReturnNoMatches() throws Exception {
        ItemPost source = createItem(PostType.LOST, ItemStatus.RESOLVED, walletCategory, libraryLocation,
                "Resolved black wallet", BASE_TIME);
        createItem(PostType.FOUND, ItemStatus.ACTIVE, walletCategory, libraryLocation,
                "Active black wallet", BASE_TIME.plusMinutes(10));

        JsonNode data = getMatches(source).path("data");

        assertThat(data.path("totalElements").asLong()).isZero();
        assertThat(data.path("content").size()).isZero();
    }

    @Test
    void matchesMissingSource_shouldReturnNotFound() throws Exception {
        mockMvc.perform(get("/api/items/{id}/matches", 999999L)
                        .header("Authorization", authHeader(user)))
                .andExpect(status().isNotFound());
    }

    @Test
    void matches_shouldRequireSourceItemOwnership() throws Exception {
        ItemPost ownItem = createItem(PostType.LOST, ItemStatus.ACTIVE, walletCategory, libraryLocation,
                "Own Wallet", BASE_TIME);
        ItemPost otherUsersItem = createItem(otherUser, PostType.LOST, ItemStatus.ACTIVE, walletCategory,
                libraryLocation, "Other Wallet", BASE_TIME);

        mockMvc.perform(get("/api/items/{id}/matches", ownItem.getId())
                        .header("Authorization", authHeader(user)))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/items/{id}/matches", otherUsersItem.getId())
                        .header("Authorization", authHeader(user)))
                .andExpect(status().isForbidden());
    }

    private JsonNode getMatches(ItemPost source) throws Exception {
        String body = mockMvc.perform(get("/api/items/{id}/matches", source.getId())
                        .header("Authorization", authHeader(user))
                        .param("page", "0")
                        .param("size", "10"))
                .andExpect(status().isOk())
                .andReturn()
                .getResponse()
                .getContentAsString();
        return objectMapper.readTree(body);
    }

    private List<Long> ids(JsonNode content) {
        List<Long> ids = new ArrayList<>();
        content.forEach(node -> ids.add(node.path("itemId").asLong()));
        return ids;
    }

    private List<String> postTypes(JsonNode content) {
        List<String> postTypes = new ArrayList<>();
        content.forEach(node -> postTypes.add(node.path("postType").asText()));
        return postTypes;
    }

    private List<Integer> scores(JsonNode content) {
        List<Integer> scores = new ArrayList<>();
        content.forEach(node -> scores.add(node.path("matchScore").asInt()));
        return scores;
    }

    private ItemPost createItem(
            PostType postType,
            ItemStatus status,
            Category category,
            Location location,
            String title,
            LocalDateTime eventTime) {
        return createItem(postType, status, category, location, title, eventTime, "black",
                "small wallet with logo", "Generic");
    }

    private ItemPost createItem(
            PostType postType,
            ItemStatus status,
            Category category,
            Location location,
            String title,
            LocalDateTime eventTime,
            String color,
            String publicDescription,
            String brand) {
        return createItem(user, postType, status, category, location, title, eventTime, color, publicDescription, brand);
    }

    private ItemPost createItem(
            User owner,
            PostType postType,
            ItemStatus status,
            Category category,
            Location location,
            String title,
            LocalDateTime eventTime) {
        return createItem(owner, postType, status, category, location, title, eventTime, "black",
                "small wallet with logo", "Generic");
    }

    private ItemPost createItem(
            User owner,
            PostType postType,
            ItemStatus status,
            Category category,
            Location location,
            String title,
            LocalDateTime eventTime,
            String color,
            String publicDescription,
            String brand) {
        ItemPost item = new ItemPost();
        item.setPostType(postType);
        item.setStatus(status);
        item.setModerationStatus(ModerationStatus.VISIBLE);
        item.setTitle(title);
        item.setCategory(category);
        item.setColor(color);
        item.setBrand(brand);
        item.setPublicDescription(publicDescription);
        item.setPrivateIdentifyingFeatures("secret marker");
        item.setEventTime(eventTime);
        item.setUniversity(universityFor(location));
        item.setLocationDetail(location.getName());
        item.setCreatedBy(owner);
        if (status == ItemStatus.CLOSED) {
            item.setClosedAt(BASE_TIME);
        }
        return itemPostRepository.saveAndFlush(item);
    }

    private ItemImage createPrimaryImage(ItemPost item, String fileUrl) {
        ItemImage image = new ItemImage();
        image.setItemPost(item);
        image.setFileUrl(fileUrl);
        image.setFileKey("items/black-wallet.jpg");
        image.setOriginalName("black-wallet.jpg");
        image.setContentType("image/jpeg");
        image.setFileSize(128L);
        image.setSortOrder(0);
        image.setPrimaryImage(true);
        return itemImageRepository.saveAndFlush(image);
    }

    private User createUser(String email, Role role, String campusCode) {
        User createdUser = new User();
        createdUser.setEmail(email);
        createdUser.setPasswordHash(passwordEncoder.encode(RAW_PASSWORD));
        createdUser.setFullName("Test User");
        createdUser.setCampusCode(campusCode);
        createdUser.setRole(role);
        createdUser.setAccountStatus(AccountStatus.ACTIVE);
        createdUser.setEmailVerified(true);
        createdUser.setReputationScore(0);
        return userRepository.saveAndFlush(createdUser);
    }

    private Category createCategory(String slug, boolean active) {
        Category category = new Category();
        category.setName("Category " + slug);
        category.setSlug(slug);
        category.setDescription("Test category");
        category.setSortOrder(0);
        category.setActive(active);
        return categoryRepository.saveAndFlush(category);
    }

    private Location createLocation(String name, LocationType type, Location parent, boolean active) {
        Location location = new Location();
        location.setName(name);
        location.setCode(name.toUpperCase().replace(" ", "-"));
        location.setLocationType(type);
        location.setParent(parent);
        location.setDescription("Test location");
        location.setActive(active);
        return locationRepository.saveAndFlush(location);
    }

    private University createUniversity(String name, String slug, boolean active) {
        University university = new University();
        university.setName(name);
        university.setSlug(slug);
        university.setActive(active);
        return universityRepository.saveAndFlush(university);
    }

    private University universityFor(Location location) {
        return location == cafeteriaLocation ? cafeteriaUniversity : libraryUniversity;
    }

    private String authHeader(User authenticatedUser) {
        return "Bearer " + jwtService.generateToken(UserPrincipal.from(authenticatedUser));
    }

    private enum ComparatorReverseInteger implements java.util.Comparator<Integer> {
        INSTANCE;

        @Override
        public int compare(Integer first, Integer second) {
            return second.compareTo(first);
        }
    }
}
