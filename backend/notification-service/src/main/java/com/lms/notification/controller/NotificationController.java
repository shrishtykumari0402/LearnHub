package com.lms.notification.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import com.lms.notification.dto.AssignmentEmailRequest;
import com.lms.notification.dto.EnrollmentEmailRequest;
import com.lms.notification.dto.OtpEmailRequest;
import com.lms.notification.dto.WelcomeEmailRequest;
import com.lms.notification.service.NotificationService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @Value("${notification.api.key}")
    private String apiKey;

    // Check internal service key
    private void checkApiKey(String key) {

        if (!apiKey.equals(key)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "Invalid service key");
        }
    }

    // Welcome email
    @PostMapping("/welcome")
    public String sendWelcomeEmail(
            @RequestHeader("X-API-KEY") String key,
            @Valid @RequestBody WelcomeEmailRequest request) {

        checkApiKey(key);
        notificationService.sendWelcomeEmail(request);

        return "Welcome email sent successfully";
    }

    // OTP email
    @PostMapping("/otp")
    public String sendOtpEmail(
            @RequestHeader("X-API-KEY") String key,
            @Valid @RequestBody OtpEmailRequest request) {

        checkApiKey(key);
        notificationService.sendOtpEmail(request);

        return "OTP sent successfully";
    }

    // Enrollment email
    @PostMapping("/enrollment")
    public String sendEnrollmentEmail(
            @RequestHeader("X-API-KEY") String key,
            @Valid @RequestBody EnrollmentEmailRequest request) {

        checkApiKey(key);
        notificationService.sendEnrollmentEmail(request);

        return "Enrollment email sent successfully";
    }

    // Assignment email
    @PostMapping("/assignment")
    public String sendAssignmentEmail(
            @RequestHeader("X-API-KEY") String key,
            @Valid @RequestBody AssignmentEmailRequest request) {

        checkApiKey(key);
        notificationService.sendAssignmentEmail(request);

        return "Assignment email sent successfully";
    }
}