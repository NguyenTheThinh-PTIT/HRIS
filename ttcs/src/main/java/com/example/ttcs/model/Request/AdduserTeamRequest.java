package com.example.ttcs.model.Request;

import java.time.LocalDate;

public class AdduserTeamRequest {

    private Long userId;
    private Long teamId;
    private String jobDetail;
    private LocalDate startDate;
    private String role; // mới được add nên role mặc đinh sẽ là Intern hoặc Member

    public LocalDate getStartDate() {
        return startDate;
    }

    public void setStartDate(LocalDate startDate) {
        this.startDate = startDate;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public Long getTeamId() {
        return teamId;
    }

    public void setTeamId(Long teamId) {
        this.teamId = teamId;
    }

    public String getJobDetail() {
        return jobDetail;
    }

    public void setJobDetail(String jobDetail) {
        this.jobDetail = jobDetail;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }
}
