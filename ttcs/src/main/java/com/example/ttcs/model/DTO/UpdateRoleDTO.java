package com.example.ttcs.model.DTO;

import java.util.List;

public class UpdateRoleDTO {

    private Long userId;
    private List<String> roles; // gửi danh sách role khi update. nếu rỗng thì tự động converter sang User

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public List<String> getRoles() {
        return roles;
    }

    public void setRoles(List<String> roles) {
        this.roles = roles;
    }
}
