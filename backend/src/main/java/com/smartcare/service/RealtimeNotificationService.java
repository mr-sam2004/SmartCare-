package com.smartcare.service;

import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;

@Service
public class RealtimeNotificationService {

    private final List<SseEmitter> doctorEmitters = new CopyOnWriteArrayList<>();
    private final List<SseEmitter> adminEmitters = new CopyOnWriteArrayList<>();

    public SseEmitter subscribeDoctor() {
        return createEmitter(doctorEmitters);
    }

    public SseEmitter subscribeAdmin() {
        return createEmitter(adminEmitters);
    }

    public void publishEmergency(Object payload) {
        sendToEmitters(doctorEmitters, "emergency-alert", payload);
        sendToEmitters(adminEmitters, "emergency-alert", payload);
    }

    public void publishBroadcastToDoctors(Object payload) {
        sendToEmitters(doctorEmitters, "broadcast", payload);
    }

    private SseEmitter createEmitter(List<SseEmitter> emitters) {
        SseEmitter emitter = new SseEmitter(0L);
        emitters.add(emitter);

        emitter.onCompletion(() -> emitters.remove(emitter));
        emitter.onTimeout(() -> emitters.remove(emitter));
        emitter.onError((e) -> emitters.remove(emitter));

        try {
            emitter.send(SseEmitter.event().name("connected").data("connected"));
        } catch (IOException e) {
            emitters.remove(emitter);
        }
        return emitter;
    }

    private void sendToEmitters(List<SseEmitter> emitters, String eventName, Object payload) {
        for (SseEmitter emitter : emitters) {
            try {
                emitter.send(SseEmitter.event().name(eventName).data(payload));
            } catch (IOException e) {
                emitters.remove(emitter);
            }
        }
    }
}
