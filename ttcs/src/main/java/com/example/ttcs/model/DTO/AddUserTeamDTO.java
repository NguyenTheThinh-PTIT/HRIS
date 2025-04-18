package com.example.ttcs.model.DTO;

import jakarta.persistence.Column;

import java.time.LocalDate;

public class AddUserTeamDTO {

    private LocalDate startDate;
    private String jobDetail;
    private String roleTeam; // enum(Leader, Intern, Member)
    private String status; // enum(Active, Leave)
    private Long teamId;

    public LocalDate getStartDate() {
        return startDate;
    }

    public void setStartDate(LocalDate startDate) {
        this.startDate = startDate;
    }

    public String getJobDetail() {
        return jobDetail;
    }

    public void setJobDetail(String jobDetail) {
        this.jobDetail = jobDetail;
    }

    public String getRoleTeam() {
        return roleTeam;
    }

    public void setRoleTeam(String roleTeam) {
        this.roleTeam = roleTeam;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Long getTeamId() {
        return teamId;
    }

    public void setTeamId(Long teamId) {
        this.teamId = teamId;
    }
}
