"use client"

import { useEffect, useState } from "react"
import { useWallet } from "@/lib/wallet"

export function AnalyticsMetrics() {
  const [analytics, setAnalytics] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const { getSpendingAnalytics } = useWallet()

  useEffect(() => {
    fetchAnalytics()
  }, [])

  const fetchAnalytics = async () => {
    try {
      setIsLoading(true)
      const data = await getSpendingAnalytics()
      setAnalytics(data)
    } catch (error) {
      console.error('Failed to fetch analytics:', error)
      // Set default values on error
      setAnalytics({
        totalSpending: 0,
        servicesUsed: 0,
        avgUsageTime: 0,
        todaySpend: 0,
        monthSpend: 0
      })
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading || !analytics) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="rounded-xl bg-white/5 border border-white/10 p-4 animate-pulse">
          <h4 className="text-sm font-medium text-gray-400">Total Spending</h4>
          <div className="h-8 bg-gray-600 rounded mt-2"></div>
          <div className="h-3 bg-gray-700 rounded mt-2 w-24"></div>
        </div>
        <div className="rounded-xl bg-white/5 border border-white/10 p-4 animate-pulse">
          <h4 className="text-sm font-medium text-gray-400">Services Used</h4>
          <div className="h-8 bg-gray-600 rounded mt-2"></div>
          <div className="h-3 bg-gray-700 rounded mt-2 w-20"></div>
        </div>
        <div className="rounded-xl bg-white/5 border border-white/10 p-4 animate-pulse">
          <h4 className="text-sm font-medium text-gray-400">Avg. Usage Time</h4>
          <div className="h-8 bg-gray-600 rounded mt-2"></div>
          <div className="h-3 bg-gray-700 rounded mt-2 w-16"></div>
        </div>
      </div>
    )
  }

  const monthSpend = Number(analytics.monthSpend) || 0
  const todaySpend = Number(analytics.todaySpend) || 0
  const spendingChange = monthSpend > 0 ?
    (((todaySpend - monthSpend) / monthSpend) * 100).toFixed(1) : "0"

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      <div className="rounded-xl bg-white/5 border border-white/10 p-4">
        <h4 className="text-sm font-medium text-gray-400">Total Spending</h4>
        <p className="text-2xl font-bold text-white">₦{analytics.totalSpending.toLocaleString()}</p>
        <p className={`text-xs ${Number(spendingChange) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
          {Number(spendingChange) >= 0 ? '+' : ''}{spendingChange}% from last month
        </p>
      </div>
      <div className="rounded-xl bg-white/5 border border-white/10 p-4">
        <h4 className="text-sm font-medium text-gray-400">Services Used</h4>
        <p className="text-2xl font-bold text-white">{analytics.servicesUsed}</p>
        <p className="text-xs text-blue-400">Active this month</p>
      </div>
      <div className="rounded-xl bg-white/5 border border-white/10 p-4">
        <h4 className="text-sm font-medium text-gray-400">Avg. Usage Time</h4>
        <p className="text-2xl font-bold text-white">{analytics.avgUsageTime.toFixed(1)}h</p>
        <p className="text-xs text-purple-400">Per session</p>
      </div>
    </div>
  )
}