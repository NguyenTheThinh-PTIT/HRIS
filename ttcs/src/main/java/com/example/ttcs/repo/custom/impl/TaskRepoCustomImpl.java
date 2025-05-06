package com.example.ttcs.repo.custom.impl;

import com.example.ttcs.model.Request.TaskDisplayRequest;
import com.example.ttcs.model.entity.UserEntity;
import com.example.ttcs.repo.UserRepo;
import com.example.ttcs.repo.custom.TaskRepoCustom;
import com.example.ttcs.service.securityService.InfoCurrentUserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Repository;
import com.example.ttcs.model.entity.TaskEntity;

import java.time.LocalTime;
import java.util.List;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;

@Repository
public class TaskRepoCustomImpl implements TaskRepoCustom {

    @PersistenceContext
    EntityManager entityManager;

    @Autowired
    private InfoCurrentUserService infoCurrentUserService;

    @Autowired
    private UserRepo userRepo;

    @Override
    public List<TaskEntity> findByFields(TaskDisplayRequest req) {
        UserEntity user = userRepo.findByUsername(infoCurrentUserService.getCurrentUsername());

        StringBuilder sql = new StringBuilder("SELECT * FROM tasks WHERE (assigned_by = :uid OR assigned_to = :uid)");

        if (req.getTaskName() != null) {
            sql.append(" AND task_name LIKE :taskName");
        }
        if (req.getId() != null) {
            sql.append(" AND id = :taskId");
        }
        if (req.getStatus() != null) {
            sql.append(" AND status LIKE :status");
        }
        if (req.getStartTime() != null) {
            sql.append(" AND start_time >= :startTime");
        }
        if (req.getEndTime() != null) {
            sql.append(" AND start_time <= :endTime");
        }
        if (req.getPower() != null && req.getUserId() != null) {
            if (req.getPower().equals("assignor")) {
                sql.append(" AND assigned_by = :customUserId");
            } else {
                sql.append(" AND assigned_to = :customUserId");
            }
        }

        var query = entityManager.createNativeQuery(sql.toString(), TaskEntity.class);
        query.setParameter("uid", user.getId());

        if (req.getTaskName() != null) query.setParameter("taskName", "%" + req.getTaskName() + "%");
        if (req.getId() != null) query.setParameter("taskId", req.getId());
        if (req.getStatus() != null) query.setParameter("status", "%" + req.getStatus() + "%");
        if (req.getStartTime() != null) query.setParameter("startTime", req.getStartTime().atStartOfDay());
        if (req.getEndTime() != null) query.setParameter("endTime", req.getEndTime().atTime(LocalTime.MAX));
        if (req.getPower() != null && req.getUserId() != null)
            query.setParameter("customUserId", req.getUserId());

        return query.getResultList();
    }


}
