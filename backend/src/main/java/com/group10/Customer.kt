package com.group10

/** Stores the order account, role, and rewards balance for a customer. */
data class Customer(
    var id: Int = -1,
    var email: String? = null,
    var role: String = "customer",
    var rewardScore: Int = 0
)
