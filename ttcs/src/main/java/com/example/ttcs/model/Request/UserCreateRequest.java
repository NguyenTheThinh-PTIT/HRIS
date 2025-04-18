package com.example.ttcs.model.Request;

import com.example.ttcs.model.DTO.AddUserTeamDTO;
import jakarta.persistence.Column;

import java.time.LocalDate;
import java.util.List;

public class UserCreateRequest {

    // thông tin cá nhân
    private String fullName;
    private String email;
    private LocalDate birthDate;
    private String sex;
    private String numberPhone;
    private String workplace;
    private String maritalStatus; // tình trạng hôn nhân
    private String nation;
    private String religion;
    private String originalPlace; // nguyên quán, quê gốc
    private String currentResidence; // nơi ở hiện tại
    private String interest;
    private String favoriteColor;
    private String favoriteFood;

    // thông tin công việc
    List<AddUserTeamDTO> listUserTeamDTO;

    public List<AddUserTeamDTO> getListUserTeamDTO() {
        return listUserTeamDTO;
    }

    public void setListUserTeamDTO(List<AddUserTeamDTO> listUserTeamDTO) {
        this.listUserTeamDTO = listUserTeamDTO;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public LocalDate getBirthDate() {
        return birthDate;
    }

    public void setBirthDate(LocalDate birthDate) {
        this.birthDate = birthDate;
    }

    public String getSex() {
        return sex;
    }

    public void setSex(String sex) {
        this.sex = sex;
    }

    public String getNumberPhone() {
        return numberPhone;
    }

    public void setNumberPhone(String numberPhone) {
        this.numberPhone = numberPhone;
    }

    public String getWorkplace() {
        return workplace;
    }

    public void setWorkplace(String workplace) {
        this.workplace = workplace;
    }

    public String getMaritalStatus() {
        return maritalStatus;
    }

    public void setMaritalStatus(String maritalStatus) {
        this.maritalStatus = maritalStatus;
    }

    public String getNation() {
        return nation;
    }

    public void setNation(String nation) {
        this.nation = nation;
    }

    public String getReligion() {
        return religion;
    }

    public void setReligion(String religion) {
        this.religion = religion;
    }

    public String getOriginalPlace() {
        return originalPlace;
    }

    public void setOriginalPlace(String originalPlace) {
        this.originalPlace = originalPlace;
    }

    public String getCurrentResidence() {
        return currentResidence;
    }

    public void setCurrentResidence(String currentResidence) {
        this.currentResidence = currentResidence;
    }

    public String getInterest() {
        return interest;
    }

    public void setInterest(String interest) {
        this.interest = interest;
    }

    public String getFavoriteColor() {
        return favoriteColor;
    }

    public void setFavoriteColor(String favoriteColor) {
        this.favoriteColor = favoriteColor;
    }

    public String getFavoriteFood() {
        return favoriteFood;
    }

    public void setFavoriteFood(String favoriteFood) {
        this.favoriteFood = favoriteFood;
    }
}
