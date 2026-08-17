package com.daocuong.campuslostfound.auth.service;

import com.daocuong.campuslostfound.auth.dto.AuthResponse;
import com.daocuong.campuslostfound.auth.dto.CurrentUserResponse;
import com.daocuong.campuslostfound.auth.dto.LoginRequest;
import com.daocuong.campuslostfound.auth.dto.RegisterRequest;
import com.daocuong.campuslostfound.auth.security.JwtService;
import com.daocuong.campuslostfound.auth.security.UserPrincipal;
import com.daocuong.campuslostfound.common.exception.ConflictException;
import com.daocuong.campuslostfound.common.exception.ResourceNotFoundException;
import com.daocuong.campuslostfound.user.entity.AccountStatus;
import com.daocuong.campuslostfound.user.entity.Role;
import com.daocuong.campuslostfound.user.entity.User;
import com.daocuong.campuslostfound.user.repository.UserRepository;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager,
            JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    @Transactional
    public CurrentUserResponse register(RegisterRequest request) {
        String email = EmailNormalizer.normalize(request.email());
        String campusCode = request.campusCode().trim();

        if (userRepository.existsByEmail(email)) {
            throw new ConflictException("Email is already registered");
        }
        if (userRepository.existsByCampusCode(campusCode)) {
            throw new ConflictException("Campus code is already registered");
        }

        User user = new User();
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setFullName(request.fullName().trim());
        user.setCampusCode(campusCode);
        user.setRole(Role.USER);
        user.setAccountStatus(AccountStatus.ACTIVE);
        user.setEmailVerified(false);
        user.setReputationScore(0);

        return toCurrentUserResponse(userRepository.save(user));
    }

    @Transactional
    public AuthResponse login(LoginRequest request) {
        String email = EmailNormalizer.normalize(request.email());
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email, request.password()));

        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        User user = userRepository.findByEmail(principal.getUsername())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setLastLoginAt(LocalDateTime.now(ZoneOffset.UTC));
        UserPrincipal refreshedPrincipal = UserPrincipal.from(user);

        return AuthResponse.bearer(jwtService.generateToken(refreshedPrincipal));
    }

    @Transactional(readOnly = true)
    public CurrentUserResponse getCurrentUser(UserPrincipal principal) {
        User user = userRepository.findById(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return toCurrentUserResponse(user);
    }

    private CurrentUserResponse toCurrentUserResponse(User user) {
        return new CurrentUserResponse(
                user.getId(),
                user.getEmail(),
                user.getFullName(),
                user.getCampusCode(),
                user.getRole(),
                user.getAccountStatus());
    }
}
