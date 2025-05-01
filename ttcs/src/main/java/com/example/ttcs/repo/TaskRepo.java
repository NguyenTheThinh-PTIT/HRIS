package com.example.ttcs.repo;

import com.example.ttcs.model.entity.TaskEntity;
import com.example.ttcs.model.entity.UserEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TaskRepo extends JpaRepository<TaskEntity, Long> {

    TaskEntity findOneById(Long id);
    List<TaskEntity> findAllByAssignedBy(UserEntity user);
    List<TaskEntity> findAllByAssignedTo(UserEntity user);
    List<TaskEntity> findAllByAssignedByOrAssignedTo(UserEntity assignor, UserEntity assignee);

}
