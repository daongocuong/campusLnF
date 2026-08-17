package com.daocuong.campuslostfound.auth;

import com.daocuong.campuslostfound.user.entity.AccountStatus;
import com.daocuong.campuslostfound.user.entity.Role;
import com.daocuong.campuslostfound.user.entity.User;
import com.daocuong.campuslostfound.conversation.repository.ConversationRepository;
import com.daocuong.campuslostfound.conversation.repository.MessageRepository;
import com.daocuong.campuslostfound.item.repository.ItemImageRepository;
import com.daocuong.campuslostfound.item.repository.ItemPostRepository;
import com.daocuong.campuslostfound.notification.repository.NotificationRepository;
import com.daocuong.campuslostfound.report.repository.ReportRepository;
import com.daocuong.campuslostfound.user.repository.UserRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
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
import org.springframework.test.web.servlet.MvcResult;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthControllerTests {

    private static final String RAW_PASSWORD = "StrongPassword123!";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ItemImageRepository itemImageRepository;

    @Autowired
    private ItemPostRepository itemPostRepository;

    @Autowired
    private ConversationRepository conversationRepository;

    @Autowired
    private MessageRepository messageRepository;

    @Autowired
    private ReportRepository reportRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @BeforeEach
    void setUp() {
        notificationRepository.deleteAllInBatch();
        reportRepository.deleteAllInBatch();
        messageRepository.deleteAllInBatch();
        conversationRepository.deleteAllInBatch();
        itemImageRepository.deleteAllInBatch();
        itemPostRepository.deleteAllInBatch();
        userRepository.deleteAllInBatch();
    }

    @Test
    void register_shouldCreateUser() throws Exception {
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "Student@University.edu.vn",
                                "password", RAW_PASSWORD,
                                "fullName", "Nguyen Van A",
                                "campusCode", "23001833",
                                "role", "ADMIN"))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.email").value("student@university.edu.vn"))
                .andExpect(jsonPath("$.data.role").value("USER"))
                .andExpect(jsonPath("$.data.accountStatus").value("ACTIVE"))
                .andExpect(jsonPath("$.data.passwordHash").doesNotExist());

        User savedUser = userRepository.findByEmail("student@university.edu.vn").orElseThrow();
        assertThat(savedUser.getPasswordHash()).isNotEqualTo(RAW_PASSWORD);
        assertThat(passwordEncoder.matches(RAW_PASSWORD, savedUser.getPasswordHash())).isTrue();
        assertThat(savedUser.getRole()).isEqualTo(Role.USER);
        assertThat(savedUser.getAccountStatus()).isEqualTo(AccountStatus.ACTIVE);
    }

    @Test
    void register_duplicateEmail_shouldReturn409() throws Exception {
        createUser("student@university.edu.vn", Role.USER, "23001833");

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "STUDENT@university.edu.vn",
                                "password", RAW_PASSWORD,
                                "fullName", "Nguyen Van B",
                                "campusCode", "23001834"))))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    void register_duplicateCampusCode_shouldReturn409() throws Exception {
        createUser("student-a@university.edu.vn", Role.USER, "23001833");

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "student-b@university.edu.vn",
                                "password", RAW_PASSWORD,
                                "fullName", "Nguyen Van B",
                                "campusCode", "23001833"))))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    void login_validCredentials_shouldReturnJwt() throws Exception {
        createUser("student@university.edu.vn", Role.USER, "23001833");

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "student@university.edu.vn",
                                "password", RAW_PASSWORD))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.accessToken").isNotEmpty())
                .andExpect(jsonPath("$.data.tokenType").value("Bearer"));
    }

    @Test
    void login_wrongPassword_shouldReturn401() throws Exception {
        createUser("student@university.edu.vn", Role.USER, "23001833");

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "student@university.edu.vn",
                                "password", "WrongPassword123!"))))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    void login_suspendedAccount_shouldReturn401() throws Exception {
        createUser("student@university.edu.vn", Role.USER, "23001833", AccountStatus.SUSPENDED);

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "student@university.edu.vn",
                                "password", RAW_PASSWORD))))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    void login_disabledAccount_shouldReturn401() throws Exception {
        createUser("student@university.edu.vn", Role.USER, "23001833", AccountStatus.DISABLED);

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "student@university.edu.vn",
                                "password", RAW_PASSWORD))))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    void me_withoutToken_shouldReturn401() throws Exception {
        mockMvc.perform(get("/api/auth/me"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    void me_withInvalidToken_shouldReturn401() throws Exception {
        mockMvc.perform(get("/api/auth/me")
                        .header("Authorization", "Bearer invalid.jwt.token"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    void me_withValidToken_shouldReturnCurrentUser() throws Exception {
        createUser("student@university.edu.vn", Role.USER, "23001833");
        String accessToken = loginAndReturnToken("student@university.edu.vn", RAW_PASSWORD);

        mockMvc.perform(get("/api/auth/me")
                        .header("Authorization", "Bearer " + accessToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.email").value("student@university.edu.vn"))
                .andExpect(jsonPath("$.data.fullName").value("Test User"))
                .andExpect(jsonPath("$.data.campusCode").value("23001833"))
                .andExpect(jsonPath("$.data.role").value("USER"))
                .andExpect(jsonPath("$.data.accountStatus").value("ACTIVE"))
                .andExpect(jsonPath("$.data.passwordHash").doesNotExist());
    }

    @Test
    void user_accessAdminEndpoint_shouldReturn403() throws Exception {
        createUser("student@university.edu.vn", Role.USER, "23001833");
        String accessToken = loginAndReturnToken("student@university.edu.vn", RAW_PASSWORD);

        mockMvc.perform(get("/api/admin/test")
                        .header("Authorization", "Bearer " + accessToken))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    void admin_accessAdminEndpoint_shouldReturn200() throws Exception {
        createUser("admin@university.edu.vn", Role.ADMIN, "STAFF001");
        String accessToken = loginAndReturnToken("admin@university.edu.vn", RAW_PASSWORD);

        mockMvc.perform(get("/api/admin/test")
                        .header("Authorization", "Bearer " + accessToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    void user_accessStaffEndpoint_shouldReturn403() throws Exception {
        createUser("student@university.edu.vn", Role.USER, "23001833");
        String accessToken = loginAndReturnToken("student@university.edu.vn", RAW_PASSWORD);

        mockMvc.perform(get("/api/staff/test")
                        .header("Authorization", "Bearer " + accessToken))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    void staff_accessStaffEndpoint_shouldReturn200() throws Exception {
        createUser("staff@university.edu.vn", Role.STAFF, "STAFF001");
        String accessToken = loginAndReturnToken("staff@university.edu.vn", RAW_PASSWORD);

        mockMvc.perform(get("/api/staff/test")
                        .header("Authorization", "Bearer " + accessToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    void admin_accessStaffEndpoint_shouldReturn200() throws Exception {
        createUser("admin@university.edu.vn", Role.ADMIN, "STAFF001");
        String accessToken = loginAndReturnToken("admin@university.edu.vn", RAW_PASSWORD);

        mockMvc.perform(get("/api/staff/test")
                        .header("Authorization", "Bearer " + accessToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    private User createUser(String email, Role role, String campusCode) {
        return createUser(email, role, campusCode, AccountStatus.ACTIVE);
    }

    private User createUser(String email, Role role, String campusCode, AccountStatus accountStatus) {
        User user = new User();
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(RAW_PASSWORD));
        user.setFullName("Test User");
        user.setCampusCode(campusCode);
        user.setRole(role);
        user.setAccountStatus(accountStatus);
        user.setEmailVerified(true);
        user.setReputationScore(0);
        return userRepository.saveAndFlush(user);
    }

    private String loginAndReturnToken(String email, String password) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", email,
                                "password", password))))
                .andExpect(status().isOk())
                .andReturn();

        JsonNode response = objectMapper.readTree(result.getResponse().getContentAsString());
        return response.path("data").path("accessToken").asText();
    }
}
