package com.example.ttcs.model.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "calculate_point")
public class CalculatePointEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;



}
