package com.example.ttcs.repo.custom;

import com.example.ttcs.model.Request.TaskDisplayRequest;
import com.example.ttcs.model.entity.TaskEntity;

import java.util.List;

public interface TaskRepoCustom {

    List<TaskEntity> findByFields(TaskDisplayRequest taskDisplayRequest);

}
