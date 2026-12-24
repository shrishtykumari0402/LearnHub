package com.lms.notification.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import com.lms.notification.dto.AssignmentEmailRequest;
import com.lms.notification.dto.EnrollmentEmailRequest;
import com.lms.notification.dto.OtpEmailRequest;
import com.lms.notification.dto.WelcomeEmailRequest;

@Service
public class NotificationService {

    private final JavaMailSender mailSender;

    public NotificationService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    @Value("${spring.mail.username}")
    private String senderEmail;

    // Common method to send email
    public void sendEmail(String email, String subject, String body) {

        SimpleMailMessage message = new SimpleMailMessage();

        message.setFrom(senderEmail);
        message.setTo(email);
        message.setSubject(subject);
        message.setText(body);

        mailSender.send(message);
    }

    // Welcome email
    public void sendWelcomeEmail(WelcomeEmailRequest request) {

        String subject = "Welcome to LearnHub";

        String body = "Hello " + request.getName() + ",\n\n"
                + "Your registration was successful.\n"
                + "Welcome to LearnHub!\n\n"
                + "Regards,\nLearnHub Team";

        sendEmail(request.getEmail(), subject, body);
    }

    // OTP email
    public void sendOtpEmail(OtpEmailRequest request) {

        String subject = "Password Reset OTP";

        String body = "Your OTP is " + request.getOtp() + "\n\n"
                + "This OTP is valid for 5 minutes.\n"
                + "Do not share this OTP with anyone.\n\n"
                + "Regards,\nLearnHub Team";

        sendEmail(request.getEmail(), subject, body);
    }

    // Enrollment confirmation email
    public void sendEnrollmentEmail(EnrollmentEmailRequest request) {

        String subject = "Course Enrollment Successful";

        String body = "You have successfully enrolled in "
                + request.getCourseName() + ".\n\n"
                + "Regards,\nLearnHub Team";

        sendEmail(request.getEmail(), subject, body);
    }

    // Assignment submission confirmation email
    public void sendAssignmentEmail(AssignmentEmailRequest request) {

        String subject = "Assignment Submitted Successfully";

        String body = "You have successfully submitted your assignment "
                + request.getAssignmentTitle() + ".\n\n"
                + "Regards,\nLearnHub Team";

        sendEmail(request.getEmail(), subject, body);
    }
}