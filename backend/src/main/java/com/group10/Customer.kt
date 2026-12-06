package com.group10

data class Customer(
    var id: Int = -1,
    var email: String? = null,
    var role: String = "customer",
    var rewardScore: Int = 0
)