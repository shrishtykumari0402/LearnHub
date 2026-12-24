package com.lms.course.dto;

public class CourseStatistics {

    private long totalCourses;
    private long activeCourses;
    private long inactiveCourses;

    public long getTotalCourses() {
        return totalCourses;
    }

    public void setTotalCourses(long totalCourses) {
        this.totalCourses = totalCourses;
    }

    public long getActiveCourses() {
        return activeCourses;
    }

    public void setActiveCourses(long activeCourses) {
        this.activeCourses = activeCourses;
    }

    public long getInactiveCourses() {
        return inactiveCourses;
    }

    public void setInactiveCourses(long inactiveCourses) {
        this.inactiveCourses = inactiveCourses;
    }
}