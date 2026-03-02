package com.smartcare.config;

import com.smartcare.model.User;
import com.smartcare.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class InitialDataConfig implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        if (userRepository.findByEmail("admin@smartcare.com").isEmpty()) {
            User admin = new User();
            admin.setFullName("System Admin");
            admin.setEmail("admin@smartcare.com");
            admin.setPassword(passwordEncoder.encode("Admin@123"));
            admin.setRole("Admin");
            admin.setIsActive(true);
            admin.setIsApproved(true);
            userRepository.save(admin);
            System.out.println("Default admin user created: admin@smartcare.com / Admin@123");
        }
    }
}
