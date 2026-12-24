package com.lms.enrollment.dto;

import java.util.List;
import java.util.ArrayList;

public class ProgressResponse {

    private Integer courseId;
    private int totalLessons;
    private int completedLessons;
    private double progressPercentage;
    private List<Integer> completedLessonIds = new ArrayList<>();

    public Integer getCourseId() {
        return courseId;
    }

    public void setCourseId(Integer courseId) {
        this.courseId = courseId;
    }

    public int getTotalLessons() {
        return totalLessons;
    }

    public void setTotalLessons(int totalLessons) {
        this.totalLessons = totalLessons;
    }

    public int getCompletedLessons() {
        return completedLessons;
    }

    public void setCompletedLessons(int completedLessons) {
        this.completedLessons = completedLessons;
    }

    public double getProgressPercentage() {
        return progressPercentage;
    }

    public void setProgressPercentage(double progressPercentage) {
        this.progressPercentage = progressPercentage;
    }

    public List<Integer> getCompletedLessonIds() {
        return completedLessonIds;
    }

    public void setCompletedLessonIds(List<Integer> completedLessonIds) {
        this.completedLessonIds = completedLessonIds;
    }
}