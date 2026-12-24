package com.lms.assignment.dto;

import jakarta.validation.constraints.Size;

public class SubmissionRequest {

    @Size(max = 5000)
    private String answer;

    @Size(max = 1000)
    private String documentUrl;

    public String getAnswer() {
        return answer;
    }

    public void setAnswer(String answer) {
        this.answer = answer;
    }

    public String getDocumentUrl() {
        return documentUrl;
    }

    public void setDocumentUrl(String documentUrl) {
        this.documentUrl = documentUrl;
    }
}