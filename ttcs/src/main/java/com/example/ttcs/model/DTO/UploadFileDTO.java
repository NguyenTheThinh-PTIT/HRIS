package com.example.ttcs.model.DTO;

public class UploadFileDTO {

    private Long taskId;
    private String sender; // username (nguời gửi file trong task)

    public Long getTaskId() {
        return taskId;
    }

    public void setTaskId(Long taskId) {
        this.taskId = taskId;
    }

    public String getSender() {
        return sender;
    }

    public void setSender(String sender) {
        this.sender = sender;
    }
}
