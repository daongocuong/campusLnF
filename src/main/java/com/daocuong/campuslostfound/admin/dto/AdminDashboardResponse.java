package com.daocuong.campuslostfound.admin.dto;

public record AdminDashboardResponse(
        long totalUsers,
        long totalStaff,
        long openItems,
        long resolvedItems,
        long closedItems,
        long hiddenItems,
        long openReports,
        long totalConversations
) {
}
