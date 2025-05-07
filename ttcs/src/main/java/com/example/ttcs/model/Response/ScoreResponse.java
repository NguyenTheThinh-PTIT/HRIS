package com.example.ttcs.model.Response;

import com.example.ttcs.model.entity.UserEntity;
import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;

public class ScoreResponse {

    private Long id;
    private String month; // VD: 02/2025
    private Long scoreMonth;
    private UserResponse user;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getMonth() {
        return month;
    }

    public void setMonth(String month) {
        this.month = month;
    }

    public Long getScoreMonth() {
        return scoreMonth;
    }

    public void setScoreMonth(Long scoreMonth) {
        this.scoreMonth = scoreMonth;
    }

    public UserResponse getUser() {
        return user;
    }

    public void setUser(UserResponse user) {
        this.user = user;
    }
}
