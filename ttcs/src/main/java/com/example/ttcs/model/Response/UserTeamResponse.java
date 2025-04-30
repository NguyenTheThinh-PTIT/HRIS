package com.example.ttcs.model.Response;

import com.example.ttcs.model.entity.UserEntity;
import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;

import java.time.LocalDate;

public class UserTeamResponse {

    private Long id;
    private LocalDate startDate;
    private String jobDetail;
    private String roleTeam; // enum(Leader, Intern, Member)
    private String status; // enum(Active, Leave)
    private UserResponse user;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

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

    public UserResponse getUser() {
        return user;
    }

    public void setUser(UserResponse user) {
        this.user = user;
    }
}
