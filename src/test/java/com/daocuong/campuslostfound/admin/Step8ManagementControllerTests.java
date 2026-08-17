package com.daocuong.campuslostfound.admin;

import com.daocuong.campuslostfound.audit.entity.AuditAction;
import com.daocuong.campuslostfound.audit.repository.AuditLogRepository;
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
import com.daocuong.campuslostfound.notification.entity.Notification;
import com.daocuong.campuslostfound.notification.entity.NotificationType;
import com.daocuong.campuslostfound.notification.repository.NotificationRepository;
import com.daocuong.campuslostfound.notification.service.NotificationService;
import com.daocuong.campuslostfound.report.repository.ReportRepository;
import com.daocuong.campuslostfound.user.entity.AccountStatus;
import com.daocuong.campuslostfound.user.entity.Role;
import com.daocuong.campuslostfound.user.entity.User;
import com.daocuong.campuslostfound.user.repository.UserRepository;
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
class Step8ManagementControllerTests {

    private static final String RAW_PASSWORD = "StrongPassword123!";
    private static final LocalDateTime EVENT_TIME = LocalDateTime.of(2026, 8, 9, 12, 0);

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

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private AuditLogRepository auditLogRepository;

    private User userA;
    private User userB;
    private User userC;
    private User staff;
    private User admin;
    private Category category;
    private Location location;

    @BeforeEach
    void setUp() {
        auditLogRepository.deleteAllInBatch();
        notificationRepository.deleteAllInBatch();
        reportRepository.deleteAllInBatch();
        messageRepository.deleteAllInBatch();
        conversationRepository.deleteAllInBatch();
        itemImageRepository.deleteAllInBatch();
        itemPostRepository.deleteAllInBatch();
        locationRepository.deleteAllInBatch();
        categoryRepository.deleteAllInBatch();
        userRepository.deleteAllInBatch();

        userA = createUser("step8-a@university.edu.vn", Role.USER, "STEP8-A");
        userB = createUser("step8-b@university.edu.vn", Role.USER, "STEP8-B");
        userC = createUser("step8-c@university.edu.vn", Role.USER, "STEP8-C");
        staff = createUser("step8-staff@university.edu.vn", Role.STAFF, "STEP8-STAFF");
        admin = createUser("step8-admin@university.edu.vn", Role.ADMIN, "STEP8-ADMIN");
        category = createCategory("step8-wallets");
        location = createLocation("Step 8 Library");
    }

    @Test
    void notifications_shouldBeVisibleAndMutableOnlyByRecipient() throws Exception {
        Notification ownNotification = notificationService.createNotification(
                userA,
                NotificationType.SYSTEM,
                "System",
                "Own notification",
                "ITEM",
                1L);
        Notification otherNotification = notificationService.createNotification(
                userB,
                NotificationType.SYSTEM,
                "System",
                "Other notification",
                "ITEM",
                2L);

        mockMvc.perform(get("/api/notifications")
                        .header("Authorization", authHeader(userA)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").value(1))
                .andExpect(jsonPath("$.data.content[0].id").value(ownNotification.getId()))
                .andExpect(jsonPath("$.data.content[0].type").value("SYSTEM"))
                .andExpect(jsonPath("$.data.content[0].content").value("Own notification"));

        mockMvc.perform(get("/api/notifications/unread-count")
                        .header("Authorization", authHeader(userA)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.unreadCount").value(1));

        mockMvc.perform(patch("/api/notifications/{id}/read", otherNotification.getId())
                        .header("Authorization", authHeader(userA)))
                .andExpect(status().isNotFound());

        mockMvc.perform(patch("/api/notifications/{id}/read", ownNotification.getId())
                        .header("Authorization", authHeader(userA)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.read").value(true))
                .andExpect(jsonPath("$.data.readAt").isNotEmpty());

        Notification userAUnreadNotification = notificationService.createNotification(
                userA,
                NotificationType.SYSTEM,
                "System",
                "Second own notification",
                "ITEM",
                3L);

        mockMvc.perform(patch("/api/notifications/read-all")
                        .header("Authorization", authHeader(userB)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.unreadCount").value(0));

        mockMvc.perform(get("/api/notifications/unread-count")
                        .header("Authorization", authHeader(userA)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.unreadCount").value(1));
        assertThat(notificationRepository.findById(userAUnreadNotification.getId()).orElseThrow().getRead())
                .isFalse();

        mockMvc.perform(get("/api/notifications"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void chatMessage_shouldCreateNotificationForReceiverOnlyWithoutPrivateMessageBody() throws Exception {
        ItemPost item = createItem(userB, PostType.FOUND, "Private Body Wallet");
        long conversationId = startConversation(item, userA);

        mockMvc.perform(post("/api/conversations/{id}/messages", conversationId)
                        .header("Authorization", authHeader(userA))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "content", "PRIVATE-CONTENT-SHOULD-NOT-BE-IN-NOTIFICATION"))))
                .andExpect(status().isCreated());

        assertThat(messageRepository.count()).isEqualTo(1);
        assertThat(notificationsFor(userB, NotificationType.NEW_MESSAGE)).hasSize(1);
        assertThat(notificationsFor(userA, NotificationType.NEW_MESSAGE)).isEmpty();

        String body = mockMvc.perform(get("/api/notifications")
                        .header("Authorization", authHeader(userB)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content[0].referenceType").value("CONVERSATION"))
                .andExpect(jsonPath("$.data.content[0].referenceId").value(conversationId))
                .andReturn()
                .getResponse()
                .getContentAsString();
        assertThat(body).doesNotContain("PRIVATE-CONTENT-SHOULD-NOT-BE-IN-NOTIFICATION");
    }

    @Test
    void matching_shouldCreateDeduplicatedMatchFoundNotifications() throws Exception {
        ItemPost lost = createItem(userA, PostType.LOST, "Black Leather Wallet");
        createItem(userB, PostType.FOUND, "Found Black Leather Wallet");

        mockMvc.perform(get("/api/items/{id}/matches", lost.getId())
                        .header("Authorization", authHeader(userA)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").value(1));

        assertThat(notifications(NotificationType.MATCH_FOUND)).hasSize(2);
        assertThat(notifications(NotificationType.MATCH_FOUND))
                .allSatisfy(notification -> assertThat(notification.getDedupKey()).isNotBlank());

        mockMvc.perform(get("/api/items/{id}/matches", lost.getId())
                        .header("Authorization", authHeader(userA)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").value(1));

        assertThat(notifications(NotificationType.MATCH_FOUND)).hasSize(2);
    }

    @Test
    void staffModeration_shouldHideRestoreAuditAndPreserveOwnerAccess() throws Exception {
        ItemPost item = createItem(userA, PostType.LOST, "Sensitive Wallet");

        mockMvc.perform(patch("/api/staff/items/{id}/moderation", item.getId())
                        .header("Authorization", authHeader(userB))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "action", "HIDE",
                                "reason", "Not staff"))))
                .andExpect(status().isForbidden());

        mockMvc.perform(patch("/api/staff/items/{id}/moderation", item.getId())
                        .header("Authorization", authHeader(staff))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "action", "HIDE",
                                "reason", "Post contains sensitive personal information"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.moderationStatus").value("HIDDEN"));

        mockMvc.perform(get("/api/items/search")
                        .header("Authorization", authHeader(userB))
                        .param("keyword", "Sensitive"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").value(0));

        mockMvc.perform(get("/api/items/{id}", item.getId())
                        .header("Authorization", authHeader(userB)))
                .andExpect(status().isNotFound());

        mockMvc.perform(get("/api/items/{id}", item.getId())
                        .header("Authorization", authHeader(userA)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.moderationStatus").value("HIDDEN"));

        mockMvc.perform(get("/api/staff/items/{id}", item.getId())
                        .header("Authorization", authHeader(staff)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.moderationStatus").value("HIDDEN"));

        assertThat(auditLogRepository.findAll())
                .extracting(auditLog -> auditLog.getAction())
                .contains(AuditAction.ITEM_HIDDEN);
        assertThat(notificationsFor(userA, NotificationType.ITEM_MODERATED)).hasSize(1);

        mockMvc.perform(patch("/api/staff/items/{id}/moderation", item.getId())
                        .header("Authorization", authHeader(staff))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "action", "RESTORE",
                                "reason", "Reviewed and allowed again"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.moderationStatus").value("VISIBLE"));

        mockMvc.perform(get("/api/items/search")
                        .header("Authorization", authHeader(userB))
                        .param("keyword", "Sensitive"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").value(1));

        assertThat(auditLogRepository.findAll())
                .extracting(auditLog -> auditLog.getAction())
                .contains(AuditAction.ITEM_RESTORED);
    }

    @Test
    void staffReportManagement_shouldReviewReportsNotifyReporterAndAuditActions() throws Exception {
        ItemPost item = createItem(userB, PostType.FOUND, "Reportable Wallet");
        long firstReportId = createReport(item, userA, "SCAM");

        mockMvc.perform(get("/api/staff/reports")
                        .header("Authorization", authHeader(userA)))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/staff/reports")
                        .header("Authorization", authHeader(staff))
                        .param("status", "OPEN"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").value(1))
                .andExpect(jsonPath("$.data.content[0].id").value(firstReportId));

        mockMvc.perform(get("/api/staff/reports/{id}", firstReportId)
                        .header("Authorization", authHeader(staff)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.id").value(firstReportId));

        mockMvc.perform(patch("/api/staff/reports/{id}/review", firstReportId)
                        .header("Authorization", authHeader(staff))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("status", "IN_REVIEW"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("IN_REVIEW"));

        mockMvc.perform(patch("/api/staff/reports/{id}/review", firstReportId)
                        .header("Authorization", authHeader(staff))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "status", "RESOLVED",
                                "resolutionNote", "Item reviewed and moderated."))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("RESOLVED"))
                .andExpect(jsonPath("$.data.resolutionNote").value("Item reviewed and moderated."));

        long secondReportId = createReport(item, userC, "OTHER");
        mockMvc.perform(patch("/api/staff/reports/{id}/review", secondReportId)
                        .header("Authorization", authHeader(staff))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "status", "REJECTED",
                                "resolutionNote", "No policy violation found."))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("REJECTED"));

        assertThat(auditLogRepository.findAll())
                .extracting(auditLog -> auditLog.getAction())
                .contains(
                        AuditAction.REPORT_IN_REVIEW,
                        AuditAction.REPORT_RESOLVED,
                        AuditAction.REPORT_REJECTED);
        assertThat(notificationsFor(userA, NotificationType.REPORT_STATUS_CHANGED)).hasSize(2);
        assertThat(notificationsFor(userC, NotificationType.REPORT_STATUS_CHANGED)).hasSize(1);
    }

    @Test
    void adminUserManagementDashboardAndAuditLogs_shouldRequireAdminAndHonorSuspendedStatus() throws Exception {
        String tokenBeforeSuspend = authHeader(userA);

        mockMvc.perform(get("/api/admin/users")
                        .header("Authorization", authHeader(userA)))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/admin/users")
                        .header("Authorization", authHeader(staff)))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/admin/users")
                        .header("Authorization", authHeader(admin)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").value(5));

        mockMvc.perform(patch("/api/admin/users/{id}/status", userA.getId())
                        .header("Authorization", authHeader(admin))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "status", "SUSPENDED",
                                "reason", "Spam violation"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.accountStatus").value("SUSPENDED"));

        mockMvc.perform(get("/api/items/search")
                        .header("Authorization", tokenBeforeSuspend))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(patch("/api/admin/users/{id}/status", userA.getId())
                        .header("Authorization", authHeader(admin))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "status", "ACTIVE",
                                "reason", "Account restored"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.accountStatus").value("ACTIVE"));

        mockMvc.perform(patch("/api/admin/users/{id}/role", userA.getId())
                        .header("Authorization", authHeader(admin))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "role", "STAFF",
                                "reason", "Promoted to moderation team"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.role").value("STAFF"));

        mockMvc.perform(patch("/api/admin/users/{id}/status", admin.getId())
                        .header("Authorization", authHeader(admin))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("status", "SUSPENDED"))))
                .andExpect(status().isConflict());

        mockMvc.perform(get("/api/admin/dashboard")
                        .header("Authorization", authHeader(staff)))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/admin/dashboard")
                        .header("Authorization", authHeader(admin)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalUsers").value(5))
                .andExpect(jsonPath("$.data.totalStaff").value(2));

        mockMvc.perform(get("/api/admin/audit-logs")
                        .header("Authorization", authHeader(staff)))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/admin/audit-logs")
                        .header("Authorization", authHeader(admin)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content", hasSize(3)));

        assertThat(auditLogRepository.findAll())
                .extracting(auditLog -> auditLog.getAction())
                .contains(
                        AuditAction.USER_SUSPENDED,
                        AuditAction.USER_ACTIVATED,
                        AuditAction.USER_ROLE_CHANGED);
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

    private long createReport(ItemPost item, User reporter, String reason) throws Exception {
        String body = mockMvc.perform(post("/api/items/{itemId}/reports", item.getId())
                        .header("Authorization", authHeader(reporter))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("reason", reason))))
                .andExpect(status().isCreated())
                .andReturn()
                .getResponse()
                .getContentAsString();
        return objectMapper.readTree(body).path("data").path("id").asLong();
    }

    private ItemPost createItem(User owner, PostType postType, String title) {
        ItemPost item = new ItemPost();
        item.setPostType(postType);
        item.setItemStatus(ItemStatus.ACTIVE);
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
        item.setCreatedBy(owner);
        return itemPostRepository.saveAndFlush(item);
    }

    private java.util.List<Notification> notifications(NotificationType type) {
        return notificationRepository.findAll()
                .stream()
                .filter(notification -> notification.getNotificationType() == type)
                .toList();
    }

    private java.util.List<Notification> notificationsFor(User recipient, NotificationType type) {
        return notificationRepository.findAll()
                .stream()
                .filter(notification -> notification.getRecipientUser().getId().equals(recipient.getId()))
                .filter(notification -> notification.getNotificationType() == type)
                .toList();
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
