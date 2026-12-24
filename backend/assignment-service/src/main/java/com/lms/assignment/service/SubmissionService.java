package com.lms.assignment.service;

import java.time.LocalDate;
import java.nio.file.Files;
import java.nio.file.Path;
import java.io.IOException;
import java.util.UUID;
import org.springframework.core.io.Resource;
import org.springframework.core.io.FileSystemResource;
import org.springframework.web.multipart.MultipartFile;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.HashMap;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

import com.lms.assignment.dto.EvaluationRequest;
import com.lms.assignment.dto.SubmissionRequest;
import com.lms.assignment.dto.SubmissionResponse;
import com.lms.assignment.entity.Assignment;
import com.lms.assignment.entity.Submission;
import com.lms.assignment.repository.AssignmentRepository;
import com.lms.assignment.repository.SubmissionRepository;

@Service
public class SubmissionService {

    private final SubmissionRepository submissionRepository;
    private final AssignmentRepository assignmentRepository;
    private final AssignmentService assignmentService;
    private final RestTemplate restTemplate;

    @Value("${notification.api.key}")
    private String apiKey;

    public SubmissionService(
            SubmissionRepository submissionRepository,
            AssignmentRepository assignmentRepository,
            AssignmentService assignmentService,
            RestTemplate restTemplate) {

        this.submissionRepository = submissionRepository;
        this.assignmentRepository = assignmentRepository;
        this.assignmentService = assignmentService;
        this.restTemplate = restTemplate;
    }

    // Get Student Email from User Service

    private String getStudentEmail(String token) {

        HttpHeaders headers = new HttpHeaders();

        headers.set("Authorization", token);

        HttpEntity<Void> entity = new HttpEntity<>(headers);

        String url = "http://user-service/profile";

        Map<?, ?> response = restTemplate.exchange(
                url, HttpMethod.GET, entity, Map.class).getBody();

        if (response == null || response.get("email") == null) {

            throw new IllegalStateException(
                    "Student email not found");
        }

        return response.get("email").toString();
    }

    // Send Assignment Submission Email

    private void sendAssignmentEmail(
            String email, String assignmentTitle) {

        String url =
                "http://notification-service/api/notifications/assignment";

        HttpHeaders headers = new HttpHeaders();

        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("X-API-KEY", apiKey);

        Map<String, String> body = new HashMap<>();

        body.put("email", email);
        body.put("assignmentTitle", assignmentTitle);

        HttpEntity<Map<String, String>> request =
                new HttpEntity<>(body, headers);

        restTemplate.postForObject(url, request, String.class);
    }

    // Student submits assignment

    public SubmissionResponse submitAssignment(
            Integer assignmentId, Integer studentId,
            SubmissionRequest request, String token) {

        if (request.getDocumentUrl() != null && !request.getDocumentUrl().isBlank()
                && !request.getDocumentUrl().matches("(?i)https?://[^\\s]+")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid document link");
        }
        return saveSubmission(assignmentId, studentId, request, token);
    }

    private SubmissionResponse saveSubmission(Integer assignmentId, Integer studentId,
            SubmissionRequest request, String token) {
        Assignment assignment = getAssignment(assignmentId);

        assignmentService.checkStudentEnrollment(
                assignment.getCourseId(), token);

        if (LocalDate.now().isAfter(assignment.getDueDate())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Assignment deadline has passed");
        }

        boolean exists = submissionRepository
                .existsByAssignmentIdAndStudentId(
                        assignmentId, studentId);

        if (exists) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Assignment already submitted");
        }

        String answer = request.getAnswer();
        String documentUrl = request.getDocumentUrl();

        if ((answer == null || answer.isBlank())
                && (documentUrl == null || documentUrl.isBlank())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Enter an answer or document link");
        }

        Submission submission = new Submission();

        submission.setAssignmentId(assignmentId);
        submission.setStudentId(studentId);
        submission.setAnswer(answer);
        submission.setDocumentUrl(documentUrl);
        submission.setSubmissionDate(LocalDate.now());
        submission.setSubmissionStatus("SUBMITTED");

        Submission savedSubmission =
                submissionRepository.save(submission);

        // Send automatic assignment email

        try {

            String email = getStudentEmail(token);

            sendAssignmentEmail(
                    email, assignment.getAssignmentTitle());

        } catch (RestClientException | IllegalStateException e) {

            System.out.println(
                    "Assignment email could not be sent: "
                    + e.getClass().getSimpleName());
        }

        return convertToResponse(savedSubmission);
    }

    // Trainer views submissions

    public List<SubmissionResponse> getSubmissions(
            Integer assignmentId, String token) {

        Assignment assignment = getAssignment(assignmentId);

        assignmentService.checkTrainerCourse(
                assignment.getCourseId(), token);

        List<Submission> submissions =
                submissionRepository.findByAssignmentId(assignmentId);

        List<SubmissionResponse> responses = new ArrayList<>();

        for (Submission submission : submissions) {

            responses.add(convertToResponse(submission));
        }

        return responses;
    }

    // Trainer gives marks and feedback

    public SubmissionResponse evaluateSubmission(
            Integer submissionId,
            EvaluationRequest request, String token) {

        Submission submission = submissionRepository
                .findById(submissionId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Submission not found"));

        Assignment assignment =
                getAssignment(submission.getAssignmentId());

        assignmentService.checkTrainerCourse(
                assignment.getCourseId(), token);

        if (request.getMarks() > assignment.getTotalMarks()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Marks cannot exceed total marks");
        }

        submission.setMarks(request.getMarks());
        submission.setFeedback(request.getFeedback());
        submission.setSubmissionStatus("EVALUATED");

        Submission updatedSubmission =
                submissionRepository.save(submission);

        return convertToResponse(updatedSubmission);
    }

    // Student views own submission

    public SubmissionResponse getMySubmission(
            Integer assignmentId, Integer studentId,
            String token) {

        Assignment assignment = getAssignment(assignmentId);

        assignmentService.checkStudentEnrollment(
                assignment.getCourseId(), token);

        Submission submission = submissionRepository
                .findByAssignmentIdAndStudentId(
                        assignmentId, studentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Submission not found"));

        return convertToResponse(submission);
    }

    // Find assignment

    private Assignment getAssignment(Integer assignmentId) {

        return assignmentRepository.findById(assignmentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Assignment not found"));
    }

    // Convert entity to response

    private SubmissionResponse convertToResponse(
            Submission submission) {

        SubmissionResponse response = new SubmissionResponse();

        response.setId(submission.getId());
        response.setAssignmentId(submission.getAssignmentId());
        response.setStudentId(submission.getStudentId());
        response.setAnswer(submission.getAnswer());
        response.setDocumentUrl(submission.getDocumentUrl());
        response.setSubmissionDate(submission.getSubmissionDate());
        response.setSubmissionStatus(submission.getSubmissionStatus());
        response.setMarks(submission.getMarks());
        response.setFeedback(submission.getFeedback());

        return response;
    }
    private final Path uploadDirectory = Path.of(System.getProperty("user.home"), "LearnHub-uploads");

    public SubmissionResponse submitPdf(Integer assignmentId, Integer studentId,
            String answer, MultipartFile file, String token) {
        if (answer != null && answer.length() > 5000)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Answer too long");
        if (file.isEmpty() || file.getSize() > 10 * 1024 * 1024)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choose a PDF up to 10 MB");
        String name = UUID.randomUUID() + ".pdf";
        Path path = uploadDirectory.resolve(name);
        try {
            byte[] bytes = file.getBytes();
            if (bytes.length < 5 || bytes[0] != '%' || bytes[1] != 'P' || bytes[2] != 'D'
                    || bytes[3] != 'F' || bytes[4] != '-')
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only PDF files are accepted");
            Files.createDirectories(uploadDirectory);
            Files.write(path, bytes);
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Unable to save PDF");
        }
        SubmissionRequest request = new SubmissionRequest();
        request.setAnswer(answer);
        request.setDocumentUrl("upload:" + name);
        try {
            return saveSubmission(assignmentId, studentId, request, token);
        } catch (RuntimeException e) {
            try { Files.deleteIfExists(path); } catch (IOException ignored) { }
            throw e;
        }
    }

    public Resource getDocument(Integer submissionId, Integer studentId, String role, String token) {
        Submission submission = submissionRepository.findById(submissionId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Submission not found"));
        Assignment assignment = getAssignment(submission.getAssignmentId());
        if ("TRAINER".equals(role)) {
            assignmentService.checkTrainerCourse(assignment.getCourseId(), token);
        } else if ("STUDENT".equals(role) && studentId.equals(submission.getStudentId())) {
            assignmentService.checkStudentEnrollment(assignment.getCourseId(), token);
        } else {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied");
        }
        String url = submission.getDocumentUrl();
        if (url == null || !url.matches("upload:[0-9a-f-]{36}[.]pdf"))
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "PDF not found");
        Resource file = new FileSystemResource(uploadDirectory.resolve(url.substring(7)));
        if (!file.exists()) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "PDF not found");
        return file;
    }
}
