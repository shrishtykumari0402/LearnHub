package com.lms.assignment.controller;

import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.core.io.Resource;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.lms.assignment.dto.AssignmentRequest;
import com.lms.assignment.dto.AssignmentResponse;
import com.lms.assignment.dto.EvaluationRequest;
import com.lms.assignment.dto.SubmissionRequest;
import com.lms.assignment.dto.SubmissionResponse;
import com.lms.assignment.service.AssignmentService;
import com.lms.assignment.service.SubmissionService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/assignments")
public class AssignmentController {

    private final AssignmentService assignmentService;
    private final SubmissionService submissionService;

    public AssignmentController(
            AssignmentService assignmentService,
            SubmissionService submissionService) {

        this.assignmentService = assignmentService;
        this.submissionService = submissionService;
    }

    // Trainer creates assignment

    @PostMapping("/trainer/create")
    public AssignmentResponse createAssignment(
            @Valid @RequestBody AssignmentRequest request,
            @RequestHeader("Authorization") String token) {

        return assignmentService.createAssignment(request, token);
    }

    // Trainer views assignments

    @GetMapping("/trainer/course/{courseId}")
    public List<AssignmentResponse> getTrainerAssignments(
            @PathVariable Integer courseId,
            @RequestHeader("Authorization") String token) {

        return assignmentService.getTrainerAssignments(
                courseId, token);
    }

    // Student views assignments

    @GetMapping("/student/course/{courseId}")
    public List<AssignmentResponse> getStudentAssignments(
            @PathVariable Integer courseId,
            @RequestHeader("Authorization") String token) {

        return assignmentService.getStudentAssignments(
                courseId, token);
    }

    // Student submits assignment

    @PostMapping(value = "/student/submit/{assignmentId}", consumes = MediaType.APPLICATION_JSON_VALUE)
    public SubmissionResponse submitAssignment(
            @PathVariable Integer assignmentId,
            @Valid @RequestBody SubmissionRequest request,
            @AuthenticationPrincipal Jwt jwt,
            @RequestHeader("Authorization") String token) {

        Number studentId = jwt.getClaim("id");

        return submissionService.submitAssignment(
                assignmentId, studentId.intValue(),
                request, token);
    }

    // Trainer views student submissions

    @GetMapping("/trainer/submissions/{assignmentId}")
    public List<SubmissionResponse> getSubmissions(
            @PathVariable Integer assignmentId,
            @RequestHeader("Authorization") String token) {

        return submissionService.getSubmissions(
                assignmentId, token);
    }

    // Trainer gives marks and feedback

    @PutMapping("/trainer/evaluate/{submissionId}")
    public SubmissionResponse evaluateSubmission(
            @PathVariable Integer submissionId,
            @Valid @RequestBody EvaluationRequest request,
            @RequestHeader("Authorization") String token) {

        return submissionService.evaluateSubmission(
                submissionId, request, token);
    }

    // Student views marks and feedback

    @GetMapping("/student/submission/{assignmentId}")
    public SubmissionResponse getMySubmission(
            @PathVariable Integer assignmentId,
            @AuthenticationPrincipal Jwt jwt,
            @RequestHeader("Authorization") String token) {

        Number studentId = jwt.getClaim("id");

        return submissionService.getMySubmission(
                assignmentId, studentId.intValue(), token);
    }
    @PostMapping(value = "/student/submit/{assignmentId}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public SubmissionResponse submitPdf(@PathVariable Integer assignmentId,
            @RequestParam(required = false) String answer,
            @RequestParam("file") MultipartFile file,
            @AuthenticationPrincipal Jwt jwt,
            @RequestHeader("Authorization") String token) {
        Number studentId = jwt.getClaim("id");
        return submissionService.submitPdf(assignmentId, studentId.intValue(), answer, file, token);
    }

    @GetMapping({"/student/document/{submissionId}", "/trainer/document/{submissionId}"})
    public ResponseEntity<Resource> document(@PathVariable Integer submissionId,
            @AuthenticationPrincipal Jwt jwt,
            @RequestHeader("Authorization") String token) {
        Number studentId = jwt.getClaim("id");
        Resource file = submissionService.getDocument(submissionId, studentId.intValue(), jwt.getClaimAsString("role"), token);
        return ResponseEntity.ok().contentType(MediaType.APPLICATION_PDF)
                .header("Content-Disposition", "attachment; filename=assignment.pdf")
                .header("X-Content-Type-Options", "nosniff")
                .body(file);
    }
}
