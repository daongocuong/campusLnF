package com.daocuong.campuslostfound.university;

import com.daocuong.campuslostfound.audit.repository.AuditLogRepository;
import com.daocuong.campuslostfound.auth.security.JwtService;
import com.daocuong.campuslostfound.auth.security.UserPrincipal;
import com.daocuong.campuslostfound.conversation.repository.ConversationRepository;
import com.daocuong.campuslostfound.conversation.repository.MessageRepository;
import com.daocuong.campuslostfound.item.repository.ItemImageRepository;
import com.daocuong.campuslostfound.item.repository.ItemPostRepository;
import com.daocuong.campuslostfound.notification.repository.NotificationRepository;
import com.daocuong.campuslostfound.report.repository.ReportRepository;
import com.daocuong.campuslostfound.university.entity.University;
import com.daocuong.campuslostfound.university.repository.UniversityRepository;
import com.daocuong.campuslostfound.user.entity.AccountStatus;
import com.daocuong.campuslostfound.user.entity.Role;
import com.daocuong.campuslostfound.user.entity.User;
import com.daocuong.campuslostfound.user.repository.UserRepository;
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

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class UniversityControllerTests {

    private static final String RAW_PASSWORD = "StrongPassword123!";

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

    @Autowired
    private AuditLogRepository auditLogRepository;

    private User admin;

    @BeforeEach
    void setUp() {
        auditLogRepository.deleteAllInBatch();
        notificationRepository.deleteAllInBatch();
        reportRepository.deleteAllInBatch();
        messageRepository.deleteAllInBatch();
        conversationRepository.deleteAllInBatch();
        itemImageRepository.deleteAllInBatch();
        itemPostRepository.deleteAllInBatch();
        universityRepository.deleteAllInBatch();
        userRepository.deleteAllInBatch();

        admin = createUser("admin@university.edu.vn", Role.ADMIN, "ADMIN-UNI");
    }

    @Test
    void getUniversities_shouldReturnOnlyActiveUniversities() throws Exception {
        createUniversity("Dai hoc Thuy Loi", "dai-hoc-thuy-loi", true);
        createUniversity("Inactive University", "inactive-university", false);

        mockMvc.perform(get("/api/universities"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(1)))
                .andExpect(jsonPath("$.data[0].name").value("Dai hoc Thuy Loi"))
                .andExpect(jsonPath("$.data[0].active").value(true));
    }

    @Test
    void adminCreateUniversity_shouldPersistActiveUniversity() throws Exception {
        mockMvc.perform(post("/api/admin/universities")
                        .header("Authorization", authHeader(admin))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("name", "Dai hoc ABC"))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.name").value("Dai hoc ABC"))
                .andExpect(jsonPath("$.data.slug").value("dai-hoc-abc"))
                .andExpect(jsonPath("$.data.active").value(true));

        assertThat(universityRepository.existsByName("Dai hoc ABC")).isTrue();
    }

    @Test
    void adminCreateDuplicateUniversityName_shouldReturn409() throws Exception {
        createUniversity("Dai hoc ABC", "dai-hoc-abc", true);

        mockMvc.perform(post("/api/admin/universities")
                        .header("Authorization", authHeader(admin))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "Dai hoc ABC",
                                "slug", "dai-hoc-abc-2"))))
                .andExpect(status().isConflict());
    }

    @Test
    void adminUpdateUniversity_shouldUpdateNameSlugAndActive() throws Exception {
        University university = createUniversity("Dai hoc ABC", "dai-hoc-abc", true);

        mockMvc.perform(patch("/api/admin/universities/{id}", university.getId())
                        .header("Authorization", authHeader(admin))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "Dai hoc DEF",
                                "active", false))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.name").value("Dai hoc DEF"))
                .andExpect(jsonPath("$.data.slug").value("dai-hoc-def"))
                .andExpect(jsonPath("$.data.active").value(false));
    }

    @Test
    void adminSoftDeleteUniversity_shouldMarkInactiveAndKeepRecordVisibleToAdmin() throws Exception {
        University university = createUniversity("Dai hoc ABC", "dai-hoc-abc", true);

        mockMvc.perform(delete("/api/admin/universities/{id}", university.getId())
                        .header("Authorization", authHeader(admin)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.active").value(false));

        assertThat(universityRepository.findById(university.getId()).orElseThrow().getActive()).isFalse();

        mockMvc.perform(get("/api/admin/universities")
                        .header("Authorization", authHeader(admin)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(1)))
                .andExpect(jsonPath("$.data[0].active").value(false));

        mockMvc.perform(get("/api/universities"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(0)));
    }

    private University createUniversity(String name, String slug, boolean active) {
        University university = new University();
        university.setName(name);
        university.setSlug(slug);
        university.setActive(active);
        return universityRepository.saveAndFlush(university);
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

    private String authHeader(User user) {
        return "Bearer " + jwtService.generateToken(UserPrincipal.from(user));
    }
}
