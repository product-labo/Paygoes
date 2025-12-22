"use client"

import { useState, useEffect } from "react"
import { ArrowUpRight, ArrowDownLeft, RefreshCw, Play, Clock, CheckCircle, AlertCircle } from "lucide-react"
import { useWallet, Transaction } from "@/lib/wallet"

export function TransactionHistory() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const { getTransactions } = useWallet()

  useEffect(() => {
    fetchTransactions()
  }, [])

  const fetchTransactions = async () => {
    try {
      setIsLoading(true)
      setError(null)
      const txs = await getTransactions()
      setTransactions(txs)
    } catch (err) {
      console.error('Failed to fetch transactions:', err)
      setError('Failed to load transactions')
    } finally {
      setIsLoading(false)
    }
  }

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'deposit':
        return ArrowDownLeft
      case 'withdraw':
        return ArrowUpRight
      case 'transfer':
        return RefreshCw
      case 'session_start':
      case 'session_end':
      case 'charge':
        return Play
      default:
        return RefreshCw
    }
  }

  const getTransactionColor = (type: string) => {
    switch (type) {
      case 'deposit':
        return 'bg-green-500'
      case 'withdraw':
        return 'bg-red-500'
      case 'transfer':
        return 'bg-blue-500'
      case 'session_start':
      case 'session_end':
      case 'charge':
        return 'bg-purple-500'
      default:
        return 'bg-gray-500'
    }
  }

  const getTransactionTitle = (tx: Transaction) => {
    switch (tx.type) {
      case 'deposit':
        return `Deposit ${tx.token}`
      case 'withdraw':
        return `Withdraw ${tx.token}`
      case 'transfer':
        return `Transfer ${tx.token}`
      case 'session_start':
        return 'Session Started'
      case 'session_end':
        return 'Session Ended'
      case 'charge':
        return 'Service Charge'
      default:
        return 'Transaction'
    }
  }

  const formatAmount = (tx: Transaction) => {
    const sign = tx.type === 'deposit' ? '+' : '-'
    return `${sign}${tx.amount} ${tx.token}`
  }

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
    const diffDays = Math.floor(diffHours / 24)

    if (diffHours < 1) {
      return 'Just now'
    } else if (diffHours < 24) {
      return `${diffHours} hours ago`
    } else if (diffDays === 1) {
      return 'Yesterday'
    } else if (diffDays < 7) {
      return `${diffDays} days ago`
    } else {
      return date.toLocaleDateString()
    }
  }

  const pendingTransactions = transactions.filter(tx => tx.status === 'pending')
  const completedTransactions = transactions.filter(tx => tx.status !== 'pending')

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5 animate-pulse">
            <div className="flex items-center gap-4">
              <div className="h-10 w-10 rounded-full bg-gray-600"></div>
              <div>
                <div className="h-4 w-32 bg-gray-600 rounded mb-2"></div>
                <div className="h-3 w-24 bg-gray-700 rounded"></div>
              </div>
            </div>
            <div className="text-right">
              <div className="h-4 w-20 bg-gray-600 rounded mb-2"></div>
              <div className="h-3 w-16 bg-gray-700 rounded"></div>
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center p-8 rounded-xl bg-red-500/10 border border-red-500/20">
        <div className="text-center">
          <AlertCircle className="h-8 w-8 text-red-400 mx-auto mb-2" />
          <p className="text-red-400 font-medium">{error}</p>
          <button 
            onClick={fetchTransactions}
            className="mt-2 text-sm text-red-300 hover:text-red-200 underline"
          >
            Try again
          </button>
        </div>
      </div>
    )
  }

  if (transactions.length === 0) {
    return (
      <div className="flex items-center justify-center p-8 rounded-xl bg-white/5 border border-white/5">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 text-gray-400 mx-auto mb-2" />
          <p className="text-gray-400 font-medium">No transactions yet</p>
          <p className="text-sm text-gray-500 mt-1">Your transaction history will appear here</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Pending Transactions */}
      {pendingTransactions.length > 0 && (
        <div className="space-y-4">
          <h4 className="text-white font-medium flex items-center gap-2">
            <Clock className="h-4 w-4 text-yellow-400" />
            Pending Transactions ({pendingTransactions.length})
          </h4>
          {pendingTransactions.map((tx) => {
            const Icon = getTransactionIcon(tx.type)
            const color = getTransactionColor(tx.type)
            
            return (
              <div
                key={tx.id}
                className="flex items-center justify-between p-4 rounded-xl bg-yellow-500/5 border border-yellow-500/20 hover:bg-yellow-500/10 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className={`h-10 w-10 rounded-full ${color}/20 flex items-center justify-center`}>
                    <Icon className={`h-5 w-5 ${color.replace("bg-", "text-")}`} />
                  </div>
                  <div>
                    <h4 className="text-white font-medium">{getTransactionTitle(tx)}</h4>
                    <p className="text-sm text-gray-400">{formatDate(tx.timestamp)}</p>
                    {tx.blockchainTx && (
                      <p className="text-xs text-blue-400">Tx: {tx.blockchainTx.slice(0, 10)}...</p>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-medium ${tx.type === 'deposit' ? "text-green-400" : "text-white"}`}>
                    {formatAmount(tx)}
                  </p>
                  <p className="text-xs text-yellow-400 capitalize flex items-center gap-1">
                    <div className="h-2 w-2 rounded-full bg-yellow-400 animate-pulse"></div>
                    {tx.status}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Completed Transactions */}
      <div className="space-y-4">
        <h4 className="text-white font-medium flex items-center gap-2">
          <CheckCircle className="h-4 w-4 text-green-400" />
          Recent Transactions
        </h4>
        {completedTransactions.map((tx) => {
          const Icon = getTransactionIcon(tx.type)
          const color = getTransactionColor(tx.type)
          
          return (
            <div
              key={tx.id}
              className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className={`h-10 w-10 rounded-full ${color}/20 flex items-center justify-center`}>
                  <Icon className={`h-5 w-5 ${color.replace("bg-", "text-")}`} />
                </div>
                <div>
                  <h4 className="text-white font-medium">{getTransactionTitle(tx)}</h4>
                  <p className="text-sm text-gray-400">{formatDate(tx.timestamp)}</p>
                  {tx.blockchainTx && (
                    <p className="text-xs text-blue-400">Tx: {tx.blockchainTx.slice(0, 10)}...</p>
                  )}
                </div>
              </div>
              <div className="text-right">
                <p className={`font-medium ${tx.type === 'deposit' ? "text-green-400" : "text-white"}`}>
                  {formatAmount(tx)}
                </p>
                <p className="text-xs text-gray-500 capitalize">{tx.status}</p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
