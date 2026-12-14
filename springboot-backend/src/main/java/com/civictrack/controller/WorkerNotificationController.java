package com.civictrack.controller;

import com.civictrack.dto.WorkerDtos.NotificationResponse;
import com.civictrack.model.Notification;
import com.civictrack.model.User;
import com.civictrack.repository.NotificationRepository;
import java.util.List;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

@RestController
@RequestMapping("/api/worker/notifications")
public class WorkerNotificationController {
    private final NotificationRepository notificationRepository;

    public WorkerNotificationController(NotificationRepository notificationRepository){
        this.notificationRepository=notificationRepository;
    }

    @GetMapping
    public List<NotificationResponse> all(@AuthenticationPrincipal User worker){
        return notificationRepository.findByUserOrderByCreatedAtDesc(worker).stream()
                .map(this::toResponse).toList();
    }

    @GetMapping("/unread-count")
    public java.util.Map<String,Long> unread(@AuthenticationPrincipal User worker){
        return java.util.Map.of("count",notificationRepository.countByUserAndReadFalse(worker));
    }

    @PatchMapping("/{id}/read")
    public NotificationResponse read(@PathVariable Long id,@AuthenticationPrincipal User worker){
        Notification notification=notificationRepository.findById(id).orElseThrow();
        if(!notification.getUser().getId().equals(worker.getId()))
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Notification belongs to another worker");
        notification.setRead(true);
        return toResponse(notificationRepository.save(notification));
    }

    private NotificationResponse toResponse(Notification notification){
        return new NotificationResponse(notification.getId(),notification.getTitle(),notification.getMessage(),
                notification.isRead(),notification.getCreatedAt());
    }
}
