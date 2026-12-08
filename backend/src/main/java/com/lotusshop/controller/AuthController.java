package com.lotusshop.controller;

import com.lotusshop.dto.AuthLoginRequest;
import com.lotusshop.dto.AuthRegisterRequest;
import com.lotusshop.dto.AuthTokenResponse;
import com.lotusshop.dto.AuthUserResponse;
import com.lotusshop.exception.BusinessException;
import com.lotusshop.model.AppUser;
import com.lotusshop.model.UserRole;
import com.lotusshop.repository.AppUserRepository;
import com.lotusshop.security.JwtService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Locale;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private static final Logger log = LoggerFactory.getLogger(AuthController.class);

    private final AppUserRepository appUserRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthController(
            AppUserRepository appUserRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService
    ) {
        this.appUserRepository = appUserRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @PostMapping("/login")
    public ResponseEntity<AuthTokenResponse> login(@Valid @RequestBody AuthLoginRequest request) {
        String normalizedUsername = request.username().trim().toLowerCase(Locale.ROOT);
        AppUser user = appUserRepository.findByUsernameIgnoreCase(normalizedUsername)
                .filter(AppUser::isActive)
                .orElseThrow(() -> {
                    log.warn("[AUDIT-LOGIN-FAIL] Unknown or inactive username '{}'", normalizedUsername);
                    return new BadCredentialsException("Tên đăng nhập hoặc mật khẩu không chính xác");
                });

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            log.warn("[AUDIT-LOGIN-FAIL] Invalid password for username '{}'", normalizedUsername);
            throw new BadCredentialsException("Tên đăng nhập hoặc mật khẩu không chính xác");
        }

        String token = jwtService.generateToken(
                user.getUsername(),
                user.getRole().name(),
                user.getAmbassadorCode()
        );
        log.info("[AUDIT-LOGIN-OK] User '{}' signed in with role {}", user.getUsername(), user.getRole());
        return ResponseEntity.ok(new AuthTokenResponse(token, AuthUserResponse.from(user)));
    }

    @PostMapping("/register")
    public ResponseEntity<AuthTokenResponse> register(@Valid @RequestBody AuthRegisterRequest request) {
        String normalizedUsername = request.username().trim().toLowerCase(Locale.ROOT);
        if (appUserRepository.existsByUsernameIgnoreCase(normalizedUsername)) {
            throw new BusinessException("Tên đăng nhập \"" + normalizedUsername + "\" đã được sử dụng");
        }
        String normalizedPhone = request.phone().trim().replaceAll("\\s+", "");
        if (!normalizedPhone.matches("^[0-9]{9,12}$")) {
            throw new BusinessException("Số điện thoại không hợp lệ (9-12 chữ số)");
        }

        AppUser created = appUserRepository.save(new AppUser(
                normalizedUsername,
                passwordEncoder.encode(request.password()),
                request.fullName().trim(),
                UserRole.CUSTOMER,
                normalizedPhone,
                null
        ));

        String token = jwtService.generateToken(created.getUsername(), created.getRole().name(), null);
        log.info("[AUDIT-REGISTER] Created new CUSTOMER account '{}'", created.getUsername());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new AuthTokenResponse(token, AuthUserResponse.from(created)));
    }

    @GetMapping("/me")
    public ResponseEntity<AuthUserResponse> me(Authentication authentication) {
        AppUser user = appUserRepository.findByUsernameIgnoreCase(authentication.getName())
                .orElseThrow(() -> new BadCredentialsException("Không tìm thấy phiên đăng nhập"));
        return ResponseEntity.ok(AuthUserResponse.from(user));
    }
}
