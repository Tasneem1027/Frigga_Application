package com.civictrack.security;

import io.jsonwebtoken.Claims;
import java.util.Date;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.stereotype.Service;

@Service
public class RevokedTokenService {
    private final Map<String, Date> revokedTokens = new ConcurrentHashMap<>();

    public void revoke(Claims claims) {
        if (claims.getId() != null) {
            revokedTokens.put(claims.getId(), claims.getExpiration());
        }
    }

    public boolean isRevoked(Claims claims) {
        removeExpiredTokens();
        return claims.getId() != null && revokedTokens.containsKey(claims.getId());
    }

    private void removeExpiredTokens() {
        Date now = new Date();
        revokedTokens.entrySet().removeIf(entry -> entry.getValue().before(now));
    }
}
