package com.daocuong.campuslostfound.conversation;

import com.daocuong.campuslostfound.auth.security.JwtService;
import com.daocuong.campuslostfound.auth.security.UserPrincipal;
import com.daocuong.campuslostfound.category.entity.Category;
import com.daocuong.campuslostfound.category.repository.CategoryRepository;
import com.daocuong.campuslostfound.conversation.entity.Conversation;
import com.daocuong.campuslostfound.conversation.entity.Message;
import com.daocuong.campuslostfound.conversation.repository.ConversationRepository;
import com.daocuong.campuslostfound.conversation.repository.MessageRepository;
import com.daocuong.campuslostfound.item.entity.ItemImage;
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
class ChatControllerTests {

    private static final String RAW_PASSWORD = "StrongPassword123!";
    private static final LocalDateTime EVENT_TIME = LocalDateTime.of(2026, 8, 8, 9, 0);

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
    private User admin;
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

        userA = createUser("chat-a@university.edu.vn", Role.USER, "CHAT-A");
        userB = createUser("chat-b@university.edu.vn", Role.USER, "CHAT-B");
        userC = createUser("chat-c@university.edu.vn", Role.USER, "CHAT-C");
        staff = createUser("chat-staff@university.edu.vn", Role.STAFF, "CHAT-STAFF");
        admin = createUser("chat-admin@university.edu.vn", Role.ADMIN, "CHAT-ADMIN");
        category = createCategory("chat-wallets");
        location = createLocation("Chat Library");
    }

    @Test
    void startConversation_shouldCreateNormalizedConversationAndReturnExistingOnDuplicate() throws Exception {
        ItemPost item = createItem(userA, PostType.FOUND, ItemStatus.ACTIVE, ModerationStatus.VISIBLE);
        createPrimaryImage(item, "/uploads/items/wallet-thumb.jpg");

        String body = mockMvc.perform(post("/api/conversations")
                        .header("Authorization", authHeader(userB))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("itemId", item.getId()))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.item.id").value(item.getId()))
                .andExpect(jsonPath("$.data.item.title").value("Black Wallet"))
                .andExpect(jsonPath("$.data.item.postType").value("FOUND"))
                .andExpect(jsonPath("$.data.item.thumbnailUrl").value("/uploads/items/wallet-thumb.jpg"))
                .andExpect(jsonPath("$.data.otherUser.id").value(userA.getId()))
                .andExpect(jsonPath("$.data.otherUser.fullName").value(userA.getFullName()))
                .andExpect(jsonPath("$.data.otherParticipant.id").value(userA.getId()))
                .andExpect(jsonPath("$.data.otherUser.email").doesNotExist())
                .andExpect(jsonPath("$.data.otherUser.role").doesNotExist())
                .andReturn()
                .getResponse()
                .getContentAsString();
        long conversationId = objectMapper.readTree(body).path("data").path("id").asLong();

        Conversation conversation = conversationRepository.findById(conversationId).orElseThrow();
        assertThat(conversation.getUserOne().getId()).isEqualTo(Math.min(userA.getId(), userB.getId()));
        assertThat(conversation.getUserTwo().getId()).isEqualTo(Math.max(userA.getId(), userB.getId()));
        assertThat(conversationRepository.count()).isEqualTo(1);

        mockMvc.perform(post("/api/conversations")
                        .header("Authorization", authHeader(userB))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("itemId", item.getId()))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.id").value(conversationId));

        assertThat(conversationRepository.count()).isEqualTo(1);
    }

    @Test
    void ownerCannotStartConversationWithOwnItem() throws Exception {
        ItemPost item = createItem(userA, PostType.LOST, ItemStatus.ACTIVE, ModerationStatus.VISIBLE);

        mockMvc.perform(post("/api/conversations")
                        .header("Authorization", authHeader(userA))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("itemId", item.getId()))))
                .andExpect(status().isConflict());
    }

    @Test
    void participantSendMessage_shouldUseAuthenticatedSenderAndTrimContent() throws Exception {
        long conversationId = startConversation(createItem(userA), userB);

        mockMvc.perform(post("/api/conversations/{id}/messages", conversationId)
                        .header("Authorization", authHeader(userB))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "content", "  Is this wallet still at the library?  ",
                                "senderId", userA.getId()))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.conversationId").value(conversationId))
                .andExpect(jsonPath("$.data.senderId").value(userB.getId()))
                .andExpect(jsonPath("$.data.senderName").value(userB.getFullName()))
                .andExpect(jsonPath("$.data.sender.id").value(userB.getId()))
                .andExpect(jsonPath("$.data.content").value("Is this wallet still at the library?"))
                .andExpect(jsonPath("$.data.readAt").doesNotExist())
                .andExpect(jsonPath("$.data.mine").value(true));

        Message savedMessage = messageRepository.findAll().getFirst();
        assertThat(savedMessage.getSenderUser().getId()).isEqualTo(userB.getId());
        assertThat(savedMessage.getContent()).isEqualTo("Is this wallet still at the library?");
    }

    @Test
    void participantCanReadMessagesAndThirdUserCannotReadOrSend() throws Exception {
        long conversationId = startConversation(createItem(userA), userB);
        sendMessage(conversationId, userB, "First message");

        mockMvc.perform(get("/api/conversations/{id}/messages", conversationId)
                        .header("Authorization", authHeader(userA)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content", hasSize(1)))
                .andExpect(jsonPath("$.data.content[0].content").value("First message"))
                .andExpect(jsonPath("$.data.content[0].senderId").value(userB.getId()))
                .andExpect(jsonPath("$.data.content[0].mine").value(false));

        mockMvc.perform(get("/api/conversations/{id}/messages", conversationId)
                        .header("Authorization", authHeader(userC)))
                .andExpect(status().isForbidden());

        mockMvc.perform(post("/api/conversations/{id}/messages", conversationId)
                        .header("Authorization", authHeader(userC))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("content", "I should not enter"))))
                .andExpect(status().isForbidden());
    }

    @Test
    void staffAndAdminCannotBypassPrivateConversationSecurity() throws Exception {
        long conversationId = startConversation(createItem(userA), userB);
        sendMessage(conversationId, userB, "Private message");

        mockMvc.perform(get("/api/conversations/{id}/messages", conversationId)
                        .header("Authorization", authHeader(staff)))
                .andExpect(status().isForbidden());

        mockMvc.perform(post("/api/conversations/{id}/messages", conversationId)
                        .header("Authorization", authHeader(admin))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("content", "Admin bypass"))))
                .andExpect(status().isForbidden());

        mockMvc.perform(patch("/api/conversations/{id}/read", conversationId)
                        .header("Authorization", authHeader(admin)))
                .andExpect(status().isForbidden());
    }

    @Test
    void invalidMessageContentAndMissingConversation_shouldReturnExpectedErrors() throws Exception {
        long conversationId = startConversation(createItem(userA), userB);

        mockMvc.perform(post("/api/conversations/{id}/messages", conversationId)
                        .header("Authorization", authHeader(userB))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("content", "   "))))
                .andExpect(status().isBadRequest());

        mockMvc.perform(post("/api/conversations/{id}/messages", conversationId)
                        .header("Authorization", authHeader(userB))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("content", "a".repeat(2001)))))
                .andExpect(status().isBadRequest());

        mockMvc.perform(get("/api/conversations/{id}/messages", 999_999L)
                        .header("Authorization", authHeader(userB)))
                .andExpect(status().isNotFound());
    }

    @Test
    void conversationList_shouldOnlyReturnCurrentUsersConversationsAndSortByLastMessageAt() throws Exception {
        long firstConversationId = startConversation(createItem(userA), userB);
        long secondConversationId = startConversation(createItem(userC), userB);
        startConversation(createItem(userA), userC);

        sendMessage(firstConversationId, userA, "Older visible message");
        sendMessage(secondConversationId, userC, "Newest visible message");

        mockMvc.perform(get("/api/conversations")
                        .header("Authorization", authHeader(userB)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").value(2))
                .andExpect(jsonPath("$.data.content[0].id").value(secondConversationId))
                .andExpect(jsonPath("$.data.content[0].lastMessage.content").value("Newest visible message"))
                .andExpect(jsonPath("$.data.content[0].lastMessage.senderId").value(userC.getId()))
                .andExpect(jsonPath("$.data.content[0].otherUser.id").value(userC.getId()))
                .andExpect(jsonPath("$.data.content[1].id").value(firstConversationId));
    }

    @Test
    void unreadCountAndMarkRead_shouldUseReadAtForMessagesFromOtherParticipantOnly() throws Exception {
        long conversationId = startConversation(createItem(userA), userB);

        sendMessage(conversationId, userA, "Message from owner");

        mockMvc.perform(get("/api/conversations/unread-count")
                        .header("Authorization", authHeader(userB)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.unreadCount").value(1));

        mockMvc.perform(get("/api/conversations")
                        .header("Authorization", authHeader(userB)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content[0].unreadCount").value(1));

        sendMessage(conversationId, userB, "Reply from requester");

        mockMvc.perform(get("/api/conversations/unread-count")
                        .header("Authorization", authHeader(userB)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.unreadCount").value(1));

        mockMvc.perform(patch("/api/conversations/{id}/read", conversationId)
                        .header("Authorization", authHeader(userB)))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/conversations/unread-count")
                        .header("Authorization", authHeader(userB)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.unreadCount").value(0));

        Message ownerMessage = messageRepository.findAll().stream()
                .filter(message -> message.getSenderUser().getId().equals(userA.getId()))
                .findFirst()
                .orElseThrow();
        Message ownMessage = messageRepository.findAll().stream()
                .filter(message -> message.getSenderUser().getId().equals(userB.getId()))
                .findFirst()
                .orElseThrow();
        assertThat(ownerMessage.getReadAt()).isNotNull();
        assertThat(ownMessage.getReadAt()).isNull();
    }

    @Test
    void messagePagination_shouldReturnNewestPageInChronologicalOrder() throws Exception {
        long conversationId = startConversation(createItem(userA), userB);
        sendMessage(conversationId, userB, "m1");
        sendMessage(conversationId, userB, "m2");
        sendMessage(conversationId, userB, "m3");

        mockMvc.perform(get("/api/conversations/{id}/messages", conversationId)
                        .header("Authorization", authHeader(userA))
                        .param("page", "0")
                        .param("size", "2"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").value(3))
                .andExpect(jsonPath("$.data.totalPages").value(2))
                .andExpect(jsonPath("$.data.content", hasSize(2)))
                .andExpect(jsonPath("$.data.content[0].content").value("m2"))
                .andExpect(jsonPath("$.data.content[1].content").value("m3"));

        mockMvc.perform(get("/api/conversations/{id}/messages", conversationId)
                        .header("Authorization", authHeader(userA))
                        .param("page", "1")
                        .param("size", "2"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content", hasSize(1)))
                .andExpect(jsonPath("$.data.content[0].content").value("m1"));
    }

    @Test
    void terminalItem_shouldKeepConversationReadableButBlockNewMessages() throws Exception {
        ItemPost item = createItem(userA);
        long conversationId = startConversation(item, userB);
        sendMessage(conversationId, userB, "Initial message");
        item.setItemStatus(ItemStatus.CLOSED);
        itemPostRepository.saveAndFlush(item);

        mockMvc.perform(get("/api/conversations/{id}/messages", conversationId)
                        .header("Authorization", authHeader(userA)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content", hasSize(1)))
                .andExpect(jsonPath("$.data.content[0].content").value("Initial message"));

        mockMvc.perform(get("/api/conversations")
                        .header("Authorization", authHeader(userB)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content[0].item.status").value("CLOSED"))
                .andExpect(jsonPath("$.data.content[0].item.moderationStatus").value("VISIBLE"));

        mockMvc.perform(post("/api/conversations/{id}/messages", conversationId)
                        .header("Authorization", authHeader(userB))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("content", "Can I still send?"))))
                .andExpect(status().isConflict());
    }

    @Test
    void conversationPagination_shouldReturnRequestedPageOnly() throws Exception {
        long firstConversationId = startConversation(createItem(userA), userB);
        long secondConversationId = startConversation(createItem(userA), userB);
        long thirdConversationId = startConversation(createItem(userA), userB);
        sendMessage(firstConversationId, userA, "first");
        sendMessage(secondConversationId, userA, "second");
        sendMessage(thirdConversationId, userA, "third");

        mockMvc.perform(get("/api/conversations")
                        .header("Authorization", authHeader(userB))
                        .param("page", "0")
                        .param("size", "2"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").value(3))
                .andExpect(jsonPath("$.data.totalPages").value(2))
                .andExpect(jsonPath("$.data.content", hasSize(2)))
                .andExpect(jsonPath("$.data.content[0].id").value(thirdConversationId))
                .andExpect(jsonPath("$.data.content[1].id").value(secondConversationId));

        mockMvc.perform(get("/api/conversations")
                        .header("Authorization", authHeader(userB))
                        .param("page", "1")
                        .param("size", "2"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content", hasSize(1)))
                .andExpect(jsonPath("$.data.content[0].id").value(firstConversationId));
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

    private ItemPost createItem(User owner) {
        return createItem(owner, PostType.FOUND, ItemStatus.ACTIVE, ModerationStatus.VISIBLE);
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

    private void createPrimaryImage(ItemPost item, String fileUrl) {
        ItemImage image = new ItemImage();
        image.setItemPost(item);
        image.setFileUrl(fileUrl);
        image.setFileKey("items/test-thumb.jpg");
        image.setOriginalName("test-thumb.jpg");
        image.setContentType("image/jpeg");
        image.setFileSize(128L);
        image.setSortOrder(0);
        image.setPrimaryImage(true);
        itemImageRepository.saveAndFlush(image);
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
