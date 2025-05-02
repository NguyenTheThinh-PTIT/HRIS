package com.example.ttcs.model.DTO;

public class ConfirmTaskDTO {

    private Long taskId;
    private String status; // enum(accepted, rejected) với người nhận việc. enum(completed, not_completed) với người giao việc

    public Long getTaskId() {
        return taskId;
    }

    public void setTaskId(Long taskId) {
        this.taskId = taskId;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
