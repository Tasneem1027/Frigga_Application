package com.civictrack.service;

import com.civictrack.dto.AdminDtos.*;
import java.sql.Timestamp;
import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

@Service
public class AdminDashboardService {
    private final JdbcTemplate jdbcTemplate;

    public AdminDashboardService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public DashboardResponse dashboard() {
        SummaryResponse summary = new SummaryResponse(
                scalar("SELECT COUNT(*) FROM complaints"),
                scalar("SELECT COUNT(*) FROM complaints WHERE status='SUBMITTED'"),
                scalar("SELECT COUNT(*) FROM complaints WHERE status='VERIFIED'"),
                scalar("SELECT COUNT(*) FROM complaints WHERE status='IN_PROGRESS'"),
                scalar("SELECT COUNT(*) FROM complaints WHERE status='RESOLVED'"),
                scalar("SELECT COUNT(*) FROM complaints WHERE status='REJECTED'"),
                scalar("SELECT COUNT(*) FROM users WHERE role='WORKER' AND active=true"),
                scalar("SELECT COUNT(*) FROM users WHERE role='WORKER' AND active=false"),
                scalar("SELECT COUNT(*) FROM departments WHERE active=true")
        );

        List<NameCount> categories = jdbcTemplate.query(
                "SELECT category, COUNT(*) AS count FROM complaints GROUP BY category ORDER BY count DESC",
                (rs, rowNum) -> new NameCount(rs.getString("category").replace('_', ' '),
                        rs.getLong("count")));

        List<NameCount> statuses = jdbcTemplate.query(
                "SELECT status, COUNT(*) AS count FROM complaints GROUP BY status",
                (rs, rowNum) -> new NameCount(rs.getString("status"),
                        rs.getLong("count")));

        List<MonthCount> monthly = jdbcTemplate.query(
                "SELECT to_char(created_at, 'Mon') AS month, COUNT(*) AS count FROM complaints " +
                "WHERE created_at >= (CURRENT_DATE - INTERVAL '12 months') " +
                "GROUP BY to_char(created_at, 'Mon'), date_trunc('month', created_at) " +
                "ORDER BY date_trunc('month', created_at)",
                (rs, rowNum) -> new MonthCount(rs.getString("month"), rs.getLong("count")));

        List<Map<String, Object>> recent = jdbcTemplate.queryForList(
                "SELECT c.id,c.complaint_code,c.title,c.category,c.priority,c.status,c.location,c.created_at,u.name citizen_name " +
                "FROM complaints c JOIN users u ON u.id=c.citizen_id ORDER BY c.created_at DESC LIMIT 8");

        return new DashboardResponse(summary, categories, statuses, monthly, recent);
    }

    private long scalar(String sql) {
        Long value = jdbcTemplate.queryForObject(sql, Long.class);
        return value == null ? 0 : value;
    }
}
