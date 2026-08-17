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
import com.daocuong.campuslostfound.notification.entity.NotificationType;
import com.daocuong.campuslostfound.notification.repository.NotificationRepository;
import com.daocuong.campuslostfound.report.repository.ReportRepository;
import com.daocuong.campuslostfound.storage.service.FileStorageService;
import com.daocuong.campuslostfound.storage.service.StoredFile;
import com.daocuong.campuslostfound.university.entity.University;
import com.daocuong.campuslostfound.university.repository.UniversityRepository;
import com.daocuong.campuslostfound.user.entity.AccountStatus;
import com.daocuong.campuslostfound.user.entity.Role;
import com.daocuong.campuslostfound.user.entity.User;
import com.daocuong.campuslostfound.user.repository.UserRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDateTime;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasSize;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.reset;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ItemManagementControllerTests {

    private static final String RAW_PASSWORD = "StrongPassword123!";
    private static final LocalDateTime EVENT_TIME = LocalDateTime.of(2026, 8, 6, 14, 30);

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

    @MockBean
    private FileStorageService fileStorageService;

    private User userA;
    private User userB;
    private User staff;
    private User admin;
    private Category category;
    private Location location;
    private University university;
    private University inactiveUniversity;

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

        reset(fileStorageService);
        when(fileStorageService.store(any()))
                .thenReturn(new StoredFile("items/test-image.jpg", "/uploads/items/test-image.jpg"));

        userA = createUser("user-a@university.edu.vn", Role.USER, "USER-A");
        userB = createUser("user-b@university.edu.vn", Role.USER, "USER-B");
        staff = createUser("staff@university.edu.vn", Role.STAFF, "STAFF-A");
        admin = createUser("admin@university.edu.vn", Role.ADMIN, "ADMIN-A");
        category = createCategory("vi-va-tui-xach", true);
        location = createLocation("Campus A", LocationType.CAMPUS, null, true);
        university = createUniversity("Dai hoc Thuy Loi", "dai-hoc-thuy-loi", true);
        inactiveUniversity = createUniversity("Inactive University", "inactive-university", false);
    }

    @Test
    void userCreatesLostItem_shouldPersistActiveOwnedItem() throws Exception {
        mockMvc.perform(post("/api/items")
                        .header("Authorization", authHeader(userA))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createItemRequest(
                                PostType.LOST,
                                category.getId(),
                                "  Tầng 3 tòa A gần A305  ")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.postType").value("LOST"))
                .andExpect(jsonPath("$.data.university.id").value(university.getId()))
                .andExpect(jsonPath("$.data.universityName").value(university.getName()))
                .andExpect(jsonPath("$.data.locationDetail").value("Tầng 3 tòa A gần A305"))
                .andExpect(jsonPath("$.data.location").value(university.getName() + " — Tầng 3 tòa A gần A305"))
                .andExpect(jsonPath("$.data.status").value("ACTIVE"))
                .andExpect(jsonPath("$.data.moderationStatus").value("PENDING"));

        ItemPost item = itemPostRepository.findAll().getFirst();
        assertThat(item.getCreatedBy().getId()).isEqualTo(userA.getId());
        assertThat(item.getStatus()).isEqualTo(ItemStatus.ACTIVE);
        assertThat(item.getModerationStatus()).isEqualTo(ModerationStatus.PENDING);
        assertThat(item.getPostType()).isEqualTo(PostType.LOST);
        assertThat(item.getUniversity().getId()).isEqualTo(university.getId());
        assertThat(item.getCustomUniversityName()).isNull();
        assertThat(item.getLocationDetail()).isEqualTo("Tầng 3 tòa A gần A305");
    }

    @Test
    void userCreatesFoundItem_shouldPersistActiveFoundItem() throws Exception {
        mockMvc.perform(post("/api/items")
                        .header("Authorization", authHeader(userA))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createItemRequest(
                                PostType.FOUND,
                                category.getId(),
                                "Ghế đá phía sau thư viện")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.postType").value("FOUND"))
                .andExpect(jsonPath("$.data.locationDetail").value("Ghế đá phía sau thư viện"))
                .andExpect(jsonPath("$.data.status").value("ACTIVE"))
                .andExpect(jsonPath("$.data.moderationStatus").value("PENDING"));
    }

    @Test
    void createItemWithUnknownUniversity_shouldReturn404() throws Exception {
        mockMvc.perform(post("/api/items")
                        .header("Authorization", authHeader(userA))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createItemRequest(PostType.FOUND, category.getId(), 999999L, "Library")))
                .andExpect(status().isNotFound());
    }

    @Test
    void createItemWithInactiveUniversity_shouldReturn409() throws Exception {
        mockMvc.perform(post("/api/items")
                        .header("Authorization", authHeader(userA))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createItemRequest(PostType.FOUND, category.getId(), inactiveUniversity.getId(), "Library")))
                .andExpect(status().isConflict());
    }

    @Test
    void createItemWithCustomUniversityMissingName_shouldReturn400() throws Exception {
        mockMvc.perform(post("/api/items")
                        .header("Authorization", authHeader(userA))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createCustomUniversityItemRequest(PostType.FOUND, category.getId(), "   ", "Library")))
                .andExpect(status().isBadRequest());
    }

    @Test
    void createItemWithCustomUniversity_shouldPersistCustomName() throws Exception {
        mockMvc.perform(post("/api/items")
                        .header("Authorization", authHeader(userA))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createCustomUniversityItemRequest(
                                PostType.FOUND,
                                category.getId(),
                                "  Dai hoc ABC  ",
                                "  Thu vien tang 2  ")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.university").doesNotExist())
                .andExpect(jsonPath("$.data.customUniversityName").value("Dai hoc ABC"))
                .andExpect(jsonPath("$.data.universityName").value("Dai hoc ABC"))
                .andExpect(jsonPath("$.data.locationDetail").value("Thu vien tang 2"));

        ItemPost item = itemPostRepository.findAll().getFirst();
        assertThat(item.getUniversity()).isNull();
        assertThat(item.getCustomUniversityName()).isEqualTo("Dai hoc ABC");
        assertThat(item.getLocationDetail()).isEqualTo("Thu vien tang 2");
    }

    @Test
    void createItemWithBlankLocationDetail_shouldReturn400() throws Exception {
        mockMvc.perform(post("/api/items")
                        .header("Authorization", authHeader(userA))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createItemRequest(PostType.FOUND, category.getId(), "")))
                .andExpect(status().isBadRequest());
    }

    @Test
    void createdItem_shouldStayPendingUntilStaffApprovesIt() throws Exception {
        String createdBody = mockMvc.perform(post("/api/items")
                        .header("Authorization", authHeader(userA))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createItemRequest(PostType.LOST, category.getId(), "Campus A")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.moderationStatus").value("PENDING"))
                .andReturn()
                .getResponse()
                .getContentAsString();
        long itemId = objectMapper.readTree(createdBody).path("data").path("id").asLong();

        mockMvc.perform(get("/api/items/search")
                        .header("Authorization", authHeader(userA)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").value(0));

        mockMvc.perform(get("/api/staff/items/pending")
                        .header("Authorization", authHeader(staff)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").value(1))
                .andExpect(jsonPath("$.data.content[0].id").value(itemId))
                .andExpect(jsonPath("$.data.content[0].moderationStatus").value("PENDING"));

        mockMvc.perform(patch("/api/staff/items/{id}/approve", itemId)
                        .header("Authorization", authHeader(staff)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.moderationStatus").value("VISIBLE"))
                .andExpect(jsonPath("$.data.reviewedAt").isNotEmpty());

        mockMvc.perform(get("/api/items/search")
                        .header("Authorization", authHeader(userA)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").value(1))
                .andExpect(jsonPath("$.data.content[0].id").value(itemId));

        mockMvc.perform(patch("/api/staff/items/{id}/moderation", itemId)
                        .header("Authorization", authHeader(staff))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "action", "HIDE",
                                "reason", "Contains personal information"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.moderationStatus").value("HIDDEN"))
                .andExpect(jsonPath("$.data.reviewedAt").isNotEmpty());

        mockMvc.perform(get("/api/items/search")
                        .header("Authorization", authHeader(userA)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").value(0));

        mockMvc.perform(patch("/api/staff/items/{id}/moderation", itemId)
                        .header("Authorization", authHeader(staff))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "action", "RESTORE",
                                "reason", "Reviewed and allowed again"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.moderationStatus").value("VISIBLE"));
    }

    @Test
    void staffHide_shouldKeepItemOutOfSearchAndStoreReason() throws Exception {
        ItemPost item = createItem(userA, category, location, PostType.FOUND, ItemStatus.ACTIVE, null);

        mockMvc.perform(patch("/api/staff/items/{id}/moderation", item.getId())
                        .header("Authorization", authHeader(staff))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "action", "HIDE",
                                "reason", "Missing location detail"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.moderationStatus").value("HIDDEN"))
                .andExpect(jsonPath("$.data.rejectionReason").value("Missing location detail"));

        mockMvc.perform(get("/api/items/search")
                        .header("Authorization", authHeader(userA)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").value(0));
    }

    @Test
    void staffDeleteItem_shouldDeletePermanentlyAndRemoveDependents() throws Exception {
        ItemPost item = createItem(userA, category, location, PostType.FOUND, ItemStatus.ACTIVE, null);
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "wallet.jpg",
                "image/jpeg",
                "jpeg-content".getBytes());

        mockMvc.perform(multipart("/api/items/{id}/images", item.getId())
                        .file(file)
                        .header("Authorization", authHeader(userA)))
                .andExpect(status().isCreated());

        long conversationId = startConversation(item, userB);
        mockMvc.perform(post("/api/conversations/{id}/messages", conversationId)
                        .header("Authorization", authHeader(userB))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("content", "Is this still available?"))))
                .andExpect(status().isCreated());
        mockMvc.perform(post("/api/items/{itemId}/reports", item.getId())
                        .header("Authorization", authHeader(userB))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "reason", "SPAM",
                                "description", "Duplicate post"))))
                .andExpect(status().isCreated());

        assertThat(itemImageRepository.count()).isEqualTo(1);
        assertThat(conversationRepository.count()).isEqualTo(1);
        assertThat(messageRepository.count()).isEqualTo(1);
        assertThat(reportRepository.count()).isEqualTo(1);
        assertThat(notificationRepository.count()).isEqualTo(1);

        mockMvc.perform(delete("/api/staff/items/{id}", item.getId())
                        .header("Authorization", authHeader(staff)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Item deleted permanently"));

        assertThat(itemPostRepository.existsById(item.getId())).isFalse();
        assertThat(itemImageRepository.count()).isZero();
        assertThat(conversationRepository.count()).isZero();
        assertThat(messageRepository.count()).isZero();
        assertThat(reportRepository.count()).isZero();
        assertThat(notificationRepository.count()).isZero();
        verify(fileStorageService).delete("items/test-image.jpg");

        mockMvc.perform(get("/api/items/search")
                        .header("Authorization", authHeader(userA)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").value(0));
    }

    @Test
    void adminItemsEndpoint_shouldModerateLikeStaff() throws Exception {
        ItemPost item = createItem(userA, category, location, PostType.LOST, ItemStatus.ACTIVE, null);
        item.setModerationStatus(ModerationStatus.PENDING);
        itemPostRepository.saveAndFlush(item);

        mockMvc.perform(get("/api/admin/items/pending")
                        .header("Authorization", authHeader(admin)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").value(1))
                .andExpect(jsonPath("$.data.content[0].id").value(item.getId()));

        mockMvc.perform(patch("/api/admin/items/{id}/approve", item.getId())
                        .header("Authorization", authHeader(admin)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.moderationStatus").value("VISIBLE"));

        ItemPost approved = itemPostRepository.findById(item.getId()).orElseThrow();
        assertThat(approved.getModerationStatus()).isEqualTo(ModerationStatus.VISIBLE);
        assertThat(approved.getReviewedBy().getId()).isEqualTo(admin.getId());
    }

    @Test
    void adminDeleteItem_shouldDeletePermanently() throws Exception {
        ItemPost item = createItem(userA, category, location, PostType.LOST, ItemStatus.ACTIVE, null);

        mockMvc.perform(delete("/api/admin/items/{id}", item.getId())
                        .header("Authorization", authHeader(admin)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Item deleted permanently"));

        assertThat(itemPostRepository.existsById(item.getId())).isFalse();
        assertThat(notificationRepository.count()).isZero();
    }

    @Test
    void userCannotModerateItem_shouldReturn403() throws Exception {
        ItemPost item = createItem(userA, category, location, PostType.LOST, ItemStatus.ACTIVE, null);

        mockMvc.perform(patch("/api/staff/items/{id}/moderation", item.getId())
                        .header("Authorization", authHeader(userA))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "action", "HIDE",
                                "reason", "Not allowed"))))
                .andExpect(status().isForbidden());

        assertThat(itemPostRepository.findById(item.getId()).orElseThrow().getModerationStatus())
                .isEqualTo(ModerationStatus.VISIBLE);
    }

    @Test
    void staffItems_shouldFilterHiddenItems() throws Exception {
        ItemPost hidden = createItem(userA, category, location, PostType.LOST, ItemStatus.ACTIVE, null);
        hidden.setModerationStatus(ModerationStatus.HIDDEN);
        itemPostRepository.saveAndFlush(hidden);
        createItem(userA, category, location, PostType.FOUND, ItemStatus.ACTIVE, null);

        mockMvc.perform(get("/api/staff/items")
                        .header("Authorization", authHeader(staff))
                        .param("moderationStatus", "HIDDEN"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").value(1))
                .andExpect(jsonPath("$.data.content[0].id").value(hidden.getId()))
                .andExpect(jsonPath("$.data.content[0].moderationStatus").value("HIDDEN"));
    }

    @Test
    void getItem_shouldReturnPublicFields() throws Exception {
        ItemPost item = createItem(userA, category, location, PostType.LOST, ItemStatus.ACTIVE, "secret marker");

        mockMvc.perform(get("/api/items/{id}", item.getId())
                        .header("Authorization", authHeader(userA)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.id").value(item.getId()))
                .andExpect(jsonPath("$.data.title").value("Ví da màu đen"))
                .andExpect(jsonPath("$.data.author.id").value(userA.getId()))
                .andExpect(jsonPath("$.data.author.fullName").value("Test User"))
                .andExpect(jsonPath("$.data.author.email").doesNotExist())
                .andExpect(jsonPath("$.data.author.campusCode").doesNotExist())
                .andExpect(jsonPath("$.data.category.id").value(category.getId()))
                .andExpect(jsonPath("$.data.university.id").value(university.getId()))
                .andExpect(jsonPath("$.data.universityName").value(university.getName()))
                .andExpect(jsonPath("$.data.locationDetail").value(location.getName()));
    }

    @Test
    void getItem_shouldOnlyExposePrivateIdentifyingFeaturesToOwnerAndModerators() throws Exception {
        String secret = "Goc phai co vet xuoc, ben trong co the ngan hang";
        ItemPost item = createItem(userA, category, location, PostType.LOST, ItemStatus.ACTIVE, secret);

        mockMvc.perform(get("/api/items/{id}", item.getId())
                        .header("Authorization", authHeader(userA)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.privateIdentifyingFeatures").value(secret));

        mockMvc.perform(get("/api/items/{id}", item.getId())
                        .header("Authorization", authHeader(staff)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.privateIdentifyingFeatures").value(secret));

        String otherUserResponse = mockMvc.perform(get("/api/items/{id}", item.getId())
                        .header("Authorization", authHeader(userB)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.privateIdentifyingFeatures").doesNotExist())
                .andReturn()
                .getResponse()
                .getContentAsString();

        assertThat(otherUserResponse).doesNotContain(secret);
        assertThat(otherUserResponse).doesNotContain("password");
        assertThat(otherUserResponse).doesNotContain("campusCode");
    }

    @Test
    void getMyItems_shouldFilterByPostTypeAndStatus() throws Exception {
        createItem(userA, category, location, PostType.LOST, ItemStatus.ACTIVE, null);
        createItem(userA, category, location, PostType.FOUND, ItemStatus.ACTIVE, null);
        createItem(userA, category, location, PostType.LOST, ItemStatus.CLOSED, null);
        createItem(userB, category, location, PostType.LOST, ItemStatus.ACTIVE, null);

        mockMvc.perform(get("/api/items/me")
                        .header("Authorization", authHeader(userA))
                        .param("postType", "LOST")
                        .param("status", "ACTIVE"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").value(1))
                .andExpect(jsonPath("$.data.content[0].postType").value("LOST"))
                .andExpect(jsonPath("$.data.content[0].status").value("ACTIVE"));
    }

    @Test
    void ownerEditsOwnItem_shouldPersistChanges() throws Exception {
        ItemPost item = createItem(userA, category, location, PostType.LOST, ItemStatus.ACTIVE, null);

        mockMvc.perform(patch("/api/items/{id}", item.getId())
                        .header("Authorization", authHeader(userA))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "title", "Ví da màu nâu",
                                "color", "Nâu",
                                "locationDetail", "Tòa A, hành lang tầng 3"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.title").value("Ví da màu nâu"))
                .andExpect(jsonPath("$.data.color").value("Nâu"))
                .andExpect(jsonPath("$.data.locationDetail").value("Tòa A, hành lang tầng 3"));

        ItemPost updated = itemPostRepository.findById(item.getId()).orElseThrow();
        assertThat(updated.getModerationStatus()).isEqualTo(ModerationStatus.PENDING);
        assertThat(updated.getTitle()).isEqualTo("Ví da màu nâu");
        assertThat(updated.getColor()).isEqualTo("Nâu");
        assertThat(updated.getLocationDetail()).isEqualTo("Tòa A, hành lang tầng 3");
    }

    @Test
    void ownerCannotEditHiddenItem_shouldReturn409() throws Exception {
        ItemPost item = createItem(userA, category, location, PostType.LOST, ItemStatus.ACTIVE, null);
        item.setModerationStatus(ModerationStatus.HIDDEN);
        item.setReviewedBy(staff);
        item.setReviewedAt(LocalDateTime.now());
        item.setRejectionReason("Contains personal information");
        itemPostRepository.saveAndFlush(item);

        mockMvc.perform(patch("/api/items/{id}", item.getId())
                        .header("Authorization", authHeader(userA))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("locationDetail", "Near the main gate"))))
                .andExpect(status().isConflict());

        ItemPost updated = itemPostRepository.findById(item.getId()).orElseThrow();
        assertThat(updated.getModerationStatus()).isEqualTo(ModerationStatus.HIDDEN);
        assertThat(updated.getRejectionReason()).isEqualTo("Contains personal information");
    }

    @Test
    void anotherUserCannotEdit_shouldReturn403AndLeaveItemUnchanged() throws Exception {
        ItemPost item = createItem(userA, category, location, PostType.LOST, ItemStatus.ACTIVE, null);

        mockMvc.perform(patch("/api/items/{id}", item.getId())
                        .header("Authorization", authHeader(userB))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("title", "Tampered title"))))
                .andExpect(status().isForbidden());

        assertThat(itemPostRepository.findById(item.getId()).orElseThrow().getTitle())
                .isEqualTo("Ví da màu đen");
    }

    @Test
    void resolvedItemCannotEdit_shouldReturn409() throws Exception {
        ItemPost item = createItem(userA, category, location, PostType.FOUND, ItemStatus.RESOLVED, null);

        mockMvc.perform(patch("/api/items/{id}", item.getId())
                        .header("Authorization", authHeader(userA))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("title", "New title"))))
                .andExpect(status().isConflict());
    }

    @Test
    void closedItemCannotEdit_shouldReturn409() throws Exception {
        ItemPost item = createItem(userA, category, location, PostType.LOST, ItemStatus.ACTIVE, null);

        mockMvc.perform(patch("/api/items/{id}/close", item.getId())
                        .header("Authorization", authHeader(userA)))
                .andExpect(status().isOk());

        mockMvc.perform(patch("/api/items/{id}", item.getId())
                        .header("Authorization", authHeader(userA))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("title", "New title"))))
                .andExpect(status().isConflict());
    }

    @Test
    void closeItem_shouldSetClosedStatusWithoutDeletingRecord() throws Exception {
        ItemPost item = createItem(userA, category, location, PostType.LOST, ItemStatus.ACTIVE, null);

        mockMvc.perform(patch("/api/items/{id}/close", item.getId())
                        .header("Authorization", authHeader(userA)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("CLOSED"));

        ItemPost closed = itemPostRepository.findById(item.getId()).orElseThrow();
        assertThat(closed.getStatus()).isEqualTo(ItemStatus.CLOSED);
        assertThat(closed.getClosedAt()).isNotNull();
        assertThat(itemPostRepository.existsById(item.getId())).isTrue();
    }

    @Test
    void ownerResolveItem_shouldSetResolvedWithoutStaffApproval() throws Exception {
        ItemPost item = createItem(userA, category, location, PostType.FOUND, ItemStatus.ACTIVE, null);

        mockMvc.perform(patch("/api/items/{id}/resolve", item.getId())
                        .header("Authorization", authHeader(userA)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("RESOLVED"))
                .andExpect(jsonPath("$.data.resolvedAt").isNotEmpty())
                .andExpect(jsonPath("$.data.closedAt").doesNotExist());

        ItemPost resolved = itemPostRepository.findById(item.getId()).orElseThrow();
        assertThat(resolved.getStatus()).isEqualTo(ItemStatus.RESOLVED);
        assertThat(resolved.getResolvedAt()).isNotNull();
        assertThat(resolved.getClosedAt()).isNull();
    }

    @Test
    void anotherUserCannotResolveItem_shouldReturn403() throws Exception {
        ItemPost item = createItem(userA, category, location, PostType.LOST, ItemStatus.ACTIVE, null);

        mockMvc.perform(patch("/api/items/{id}/resolve", item.getId())
                        .header("Authorization", authHeader(userB)))
                .andExpect(status().isForbidden());

        assertThat(itemPostRepository.findById(item.getId()).orElseThrow().getStatus())
                .isEqualTo(ItemStatus.ACTIVE);
    }

    @Test
    void anotherUserCannotCloseItem_shouldReturn403() throws Exception {
        ItemPost item = createItem(userA, category, location, PostType.LOST, ItemStatus.ACTIVE, null);

        mockMvc.perform(patch("/api/items/{id}/close", item.getId())
                        .header("Authorization", authHeader(userB)))
                .andExpect(status().isForbidden());

        assertThat(itemPostRepository.findById(item.getId()).orElseThrow().getStatus())
                .isEqualTo(ItemStatus.ACTIVE);
    }

    @Test
    void uploadValidImage_shouldCreateItemImageAndCallFileStorage() throws Exception {
        ItemPost item = createItem(userA, category, location, PostType.LOST, ItemStatus.ACTIVE, null);
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "wallet.jpg",
                "image/jpeg",
                "jpeg-content".getBytes());

        mockMvc.perform(multipart("/api/items/{id}/images", item.getId())
                        .file(file)
                        .header("Authorization", authHeader(userA)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.url").value("/uploads/items/test-image.jpg"))
                .andExpect(jsonPath("$.data.contentType").value("image/jpeg"));

        assertThat(itemImageRepository.count()).isEqualTo(1);
        verify(fileStorageService).store(any());
    }

    @Test
    void uploadInvalidImage_shouldReturn400() throws Exception {
        ItemPost item = createItem(userA, category, location, PostType.LOST, ItemStatus.ACTIVE, null);
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "malware.exe",
                "application/octet-stream",
                "bad".getBytes());

        mockMvc.perform(multipart("/api/items/{id}/images", item.getId())
                        .file(file)
                        .header("Authorization", authHeader(userA)))
                .andExpect(status().isBadRequest());

        verify(fileStorageService, never()).store(any());
    }

    @Test
    void uploadTooLargeImage_shouldReturn413() throws Exception {
        ItemPost item = createItem(userA, category, location, PostType.LOST, ItemStatus.ACTIVE, null);
        byte[] content = new byte[2048];
        MockMultipartFile file = new MockMultipartFile("file", "large.png", "image/png", content);

        mockMvc.perform(multipart("/api/items/{id}/images", item.getId())
                        .file(file)
                        .header("Authorization", authHeader(userA)))
                .andExpect(status().isPayloadTooLarge());

        verify(fileStorageService, never()).store(any());
    }

    @Test
    void userCannotUploadImageToAnotherUsersItem_shouldReturn403() throws Exception {
        ItemPost item = createItem(userA, category, location, PostType.LOST, ItemStatus.ACTIVE, null);
        MockMultipartFile file = new MockMultipartFile("file", "wallet.webp", "image/webp", "webp".getBytes());

        mockMvc.perform(multipart("/api/items/{id}/images", item.getId())
                        .file(file)
                        .header("Authorization", authHeader(userB)))
                .andExpect(status().isForbidden());

        verify(fileStorageService, never()).store(any());
    }

    @Test
    void uploadedFiles_shouldBeServedFromConfiguredUploadRootWithoutAuthentication() throws Exception {
        byte[] content = "test-image-content".getBytes(StandardCharsets.UTF_8);
        Path uploadedFile = Path.of("target/test-uploads/items/resource-test.jpg");
        Files.createDirectories(uploadedFile.getParent());
        Files.write(uploadedFile, content);

        mockMvc.perform(get("/uploads/items/resource-test.jpg"))
                .andExpect(status().isOk())
                .andExpect(content().bytes(content));
    }

    @Test
    void adminCategoryEndpoints_shouldRequireAdminRole() throws Exception {
        mockMvc.perform(post("/api/admin/categories")
                        .header("Authorization", authHeader(userA))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "Điện thoại",
                                "slug", "dien-thoai"))))
                .andExpect(status().isForbidden());

        String adminCategoryResponse = mockMvc.perform(post("/api/admin/categories")
                        .header("Authorization", authHeader(admin))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "Điện thoại",
                                "slug", "dien-thoai"))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.name").value("Điện thoại"))
                .andReturn()
                .getResponse()
                .getContentAsString();

        Long categoryId = objectMapper.readTree(adminCategoryResponse).path("data").path("id").asLong();
        mockMvc.perform(patch("/api/admin/categories/{id}", categoryId)
                        .header("Authorization", authHeader(admin))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "description", "Mobile phones",
                                "active", false))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.active").value(false));
    }

    @Test
    void getCategories_shouldReturnOnlyActiveCategories() throws Exception {
        createCategory("dien-thoai", true);
        createCategory("inactive-category", false);

        mockMvc.perform(get("/api/categories"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(2)))
                .andExpect(jsonPath("$.data[0].active").value(true))
                .andExpect(jsonPath("$.data[1].active").value(true));
    }

    @Test
    void locationEndpoints_shouldReturnActiveHierarchy() throws Exception {
        Location building = createLocation("Building A", LocationType.BUILDING, location, true);
        createLocation("Inactive Building", LocationType.BUILDING, location, false);
        createLocation("Inactive Campus", LocationType.CAMPUS, null, false);

        mockMvc.perform(get("/api/locations"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(1)))
                .andExpect(jsonPath("$.data[0].id").value(location.getId()));

        mockMvc.perform(get("/api/locations/{id}/children", location.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(1)))
                .andExpect(jsonPath("$.data[0].id").value(building.getId()));
    }

    private String createItemRequest(PostType postType, Long categoryId, String locationDetail) throws Exception {
        return createItemRequest(postType, categoryId, university.getId(), locationDetail);
    }

    private String createItemRequest(
            PostType postType,
            Long categoryId,
            Long universityId,
            String locationDetail) throws Exception {
        return objectMapper.writeValueAsString(Map.of(
                "postType", postType.name(),
                "title", "Ví da màu đen",
                "categoryId", categoryId,
                "color", "Đen",
                "brand", "Không rõ",
                "publicDescription", "Ví nhỏ có logo hình tròn",
                "privateIdentifyingFeatures", "Góc phải có vết xước",
                "eventTime", EVENT_TIME.toString(),
                "universityId", universityId,
                "locationDetail", locationDetail));
    }

    private String createCustomUniversityItemRequest(
            PostType postType,
            Long categoryId,
            String customUniversityName,
            String locationDetail) throws Exception {
        return objectMapper.writeValueAsString(Map.of(
                "postType", postType.name(),
                "title", "Ví da màu đen",
                "categoryId", categoryId,
                "color", "Đen",
                "brand", "Không rõ",
                "publicDescription", "Ví nhỏ có logo hình tròn",
                "privateIdentifyingFeatures", "Góc phải có vết xước",
                "eventTime", EVENT_TIME.toString(),
                "customUniversityName", customUniversityName,
                "locationDetail", locationDetail));
    }

    private ItemPost createItem(
            User owner,
            Category itemCategory,
            Location itemLocation,
            PostType postType,
            ItemStatus status,
            String privateIdentifyingFeatures) {
        ItemPost item = new ItemPost();
        item.setPostType(postType);
        item.setStatus(status);
        item.setModerationStatus(ModerationStatus.VISIBLE);
        item.setTitle("Ví da màu đen");
        item.setCategory(itemCategory);
        item.setColor("Đen");
        item.setBrand("Không rõ");
        item.setPublicDescription("Ví nhỏ có logo hình tròn");
        item.setPrivateIdentifyingFeatures(privateIdentifyingFeatures);
        item.setEventTime(EVENT_TIME);
        item.setUniversity(university);
        item.setLocationDetail(itemLocation.getName());
        item.setCreatedBy(owner);
        if (status == ItemStatus.CLOSED) {
            item.setClosedAt(LocalDateTime.now());
        }
        return itemPostRepository.saveAndFlush(item);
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

    private User createUser(String email, Role role, String campusCode) {
        User user = new User();
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(RAW_PASSWORD));
        user.setFullName("Test User");
        user.setCampusCode(campusCode);
        user.setRole(role);
        user.setAccountStatus(AccountStatus.ACTIVE);
        user.setEmailVerified(true);
        user.setReputationScore(0);
        return userRepository.saveAndFlush(user);
    }

    private Category createCategory(String slug, boolean active) {
        Category createdCategory = new Category();
        createdCategory.setName("Category " + slug);
        createdCategory.setSlug(slug);
        createdCategory.setDescription("Test category");
        createdCategory.setSortOrder(0);
        createdCategory.setActive(active);
        return categoryRepository.saveAndFlush(createdCategory);
    }

    private Location createLocation(String name, LocationType type, Location parent, boolean active) {
        Location createdLocation = new Location();
        createdLocation.setName(name);
        createdLocation.setCode(name.toUpperCase().replace(" ", "-"));
        createdLocation.setLocationType(type);
        createdLocation.setParent(parent);
        createdLocation.setDescription("Test location");
        createdLocation.setActive(active);
        return locationRepository.saveAndFlush(createdLocation);
    }

    private University createUniversity(String name, String slug, boolean active) {
        University createdUniversity = new University();
        createdUniversity.setName(name);
        createdUniversity.setSlug(slug);
        createdUniversity.setActive(active);
        return universityRepository.saveAndFlush(createdUniversity);
    }

    private String authHeader(User user) {
        return "Bearer " + jwtService.generateToken(UserPrincipal.from(user));
    }
}
