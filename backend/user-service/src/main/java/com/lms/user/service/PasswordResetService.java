package com.lms.user.service;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.client.RestClientException;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.interceptor.TransactionAspectSupport;

import com.lms.user.entity.User;
import com.lms.user.entity.PasswordResetOtp;
import com.lms.user.repository.UserRepository;
import com.lms.user.repository.PasswordResetOtpRepository;
import com.lms.user.dto.ForgotPasswordRequest;
import com.lms.user.dto.VerifyOtpRequest;
import com.lms.user.dto.ResetPasswordRequest;

@Service
public class PasswordResetService {

    private final UserRepository userRepository;

    private final PasswordResetOtpRepository otpRepository;

    private final PasswordEncoder passwordEncoder;

    private final NotificationClient notificationClient;

    public PasswordResetService(UserRepository userRepository, PasswordResetOtpRepository otpRepository, PasswordEncoder passwordEncoder, NotificationClient notificationClient) {
        this.userRepository = userRepository;
        this.otpRepository = otpRepository;
        this.passwordEncoder = passwordEncoder;
        this.notificationClient = notificationClient;
    }

    private SecureRandom random = new SecureRandom();

    // Forgot Password
    @Transactional
    public String forgotPassword(ForgotPasswordRequest request) {

        String email = request.getEmail();

        if (email == null || email.isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Email is required");
        }

        User user = userRepository.findByEmail(email);

        if (user == null) {

            return "If email is registered, OTP will be sent";
        }

        email = user.getEmail();

        PasswordResetOtp record = otpRepository.findByEmail(email);

        if (record != null && record.getExpiryTime() != null
                && record.getExpiryTime().isAfter(LocalDateTime.now())) {

            return "If email is registered, OTP will be sent";
        }

        int number = 100000 + random.nextInt(900000);

        String otp = String.valueOf(number);

        if (record == null) {

            record = new PasswordResetOtp();
        }

        record.setEmail(email);
        record.setOtp(passwordEncoder.encode(otp));
        record.setExpiryTime(LocalDateTime.now().plusMinutes(5));
        record.setVerified(false);
        record.setAttempts(0);
        record.setPasswordResetToken(null);
        record.setPasswordResetTokenExpiry(null);

        otpRepository.save(record);

        // Send OTP through Notification Service
        try {

            notificationClient.sendOtpEmail(email, otp);

        } catch (RestClientException | IllegalStateException e) {

            TransactionAspectSupport.currentTransactionStatus()
                    .setRollbackOnly();

            System.out.println("OTP email could not be sent");
        }

        return "If email is registered, OTP will be sent";
    }

    // Verify OTP
    public String verifyOtp(VerifyOtpRequest request) {

        PasswordResetOtp record =
                otpRepository.findByEmail(request.getEmail());

        if (record == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid OTP");
        }

        if (record.getExpiryTime() == null ||
                !record.getExpiryTime().isAfter(LocalDateTime.now())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "OTP expired");
        }

        if (record.isVerified()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "OTP already verified");
        }

        if (record.getAttempts() >= 5) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "OTP attempt limit reached");
        }

        if (request.getOtp() == null ||
                !passwordEncoder.matches(request.getOtp(),
                        record.getOtp())) {

            record.setAttempts(record.getAttempts() + 1);

            otpRepository.save(record);

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid OTP");
        }

        String passwordResetToken = UUID.randomUUID().toString();

        record.setVerified(true);

        record.setPasswordResetToken(
                passwordEncoder.encode(passwordResetToken));

        record.setPasswordResetTokenExpiry(
                LocalDateTime.now().plusMinutes(10));

        otpRepository.save(record);

        return passwordResetToken;
    }

    // Reset Password
    @Transactional
    public String resetPassword(ResetPasswordRequest request) {

        PasswordResetOtp record =
                otpRepository.findByEmail(request.getEmail());

        if (record == null || !record.isVerified()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "OTP not verified");
        }

        if (record.getPasswordResetTokenExpiry() == null ||
                !record.getPasswordResetTokenExpiry()
                        .isAfter(LocalDateTime.now())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Token expired");
        }

        if (request.getPasswordResetToken() == null ||
                record.getPasswordResetToken() == null ||
                !passwordEncoder.matches(request.getPasswordResetToken(),
                        record.getPasswordResetToken())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid token");
        }

        if (request.getNewPassword() == null ||
                request.getNewPassword().length() < 8 ||
                request.getNewPassword().getBytes(
                        java.nio.charset.StandardCharsets.UTF_8).length > 72) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid password length");
        }

        User user = userRepository.findByEmail(record.getEmail());

        if (user == null) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "User not found");
        }

        user.setPassword(
                passwordEncoder.encode(request.getNewPassword()));

        userRepository.save(user);

        otpRepository.delete(record);

        return "Password reset successfully";
    }
}