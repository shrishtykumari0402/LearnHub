package com.lms.user.controller;

import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

import com.lms.user.service.UserService;
import com.lms.user.service.PasswordResetService;

import com.lms.user.dto.RegisterRequest;
import com.lms.user.dto.LoginRequest;
import com.lms.user.dto.UserResponse;
import com.lms.user.dto.LoginResponse;
import com.lms.user.dto.ForgotPasswordRequest;
import com.lms.user.dto.VerifyOtpRequest;
import com.lms.user.dto.ResetPasswordRequest;

@RestController
@RequestMapping("/auth")
public class UserController {

    private final UserService userService;

    private final PasswordResetService passwordResetService;

    public UserController(UserService userService, PasswordResetService passwordResetService) {
        this.userService = userService;
        this.passwordResetService = passwordResetService;
    }

    // Student Registration

    @PostMapping("/register")
    public UserResponse register(@RequestBody RegisterRequest request) {

        return userService.register(request);
    }

    // User Login

    @PostMapping("/login")
    public LoginResponse login(@RequestBody LoginRequest request) {

        return userService.login(request);
    }

    // Forgot Password

    @PostMapping("/forgot-password")
    public String forgotPassword(@RequestBody ForgotPasswordRequest request) {

        return passwordResetService.forgotPassword(request);
    }

    // Verify OTP

    @PostMapping("/verify-otp")
    public String verifyOtp(@RequestBody VerifyOtpRequest request) {

        return passwordResetService.verifyOtp(request);
    }

    // Reset Password

    @PostMapping("/reset-password")
    public String resetPassword(@RequestBody ResetPasswordRequest request) {

        return passwordResetService.resetPassword(request);
    }
}