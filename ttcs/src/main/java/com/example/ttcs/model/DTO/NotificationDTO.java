package com.example.ttcs.model.DTO;

import com.example.ttcs.model.entity.UserEntity;

import java.util.Optional;

public class NotificationDTO {

    private Long recipientId;
    private String title;
    private String content;
    private Object infoNotification;

    public Long getRecipientId() {
        return recipientId;
    }

    public void setRecipientId(Long recipientId) {
        this.recipientId = recipientId;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public Object getInfoNotification() {
        return infoNotification;
    }

    public void setInfoNotification(Object infoNotification) {
        this.infoNotification = infoNotification;
    }
}
