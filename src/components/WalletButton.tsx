'use client'

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import {
  AlertTriangle,
  Check,
  ChevronDown,
  Copy,
  LogOut,
  Network,
} from 'lucide-react'
import { useSwitchChain } from 'wagmi'
import { useWalletLink, WalletLinkModal } from '@stability-nexus/walletlink'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@radix-ui/react-dropdown-menu'
import { cn } from '@/lib/utils'

const baseButtonClass =
  'font-semibold rounded-full bg-gradient-to-r from-emerald-500 to-cyan-500 text-white shadow-lg shadow-emerald-500/25 transition-all hover:from-emerald-400 hover:to-cyan-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/70 focus-visible:ring-offset-2'

const menuClass =
  'min-w-[210px] rounded-xl border border-emerald-400/20 bg-background/95 p-1 text-foreground shadow-xl backdrop-blur-xl z-[1002]'

const menuItemClass =
  'flex cursor-pointer select-none items-center gap-2 rounded-lg px-3 py-2 text-sm outline-none transition-colors focus:bg-emerald-400/10 data-[highlighted]:bg-emerald-400/10'

function shortAddress(address?: string) {
  if (!address) return ''
  return `${address.slice(0, 6)}…${address.slice(-4)}`
}

export function WalletButton({ compact = false }: { compact?: boolean }) {
  const {
    address,
    chain,
    chainId,
    disconnect,
    isConnected,
    isConnecting,
  } = useWalletLink()
  const { chains, switchChain } = useSwitchChain()
  const [pickerOpen, setPickerOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (copyTimer.current) clearTimeout(copyTimer.current)
    }
  }, [])

  const wrongNetwork = isConnected && !chain
  const preferredChain = chains[0]

  async function copyAddress() {
    if (!address) return

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(address)
      } else {
        const field = document.createElement('textarea')
        field.value = address
        field.style.position = 'fixed'
        field.style.opacity = '0'
        document.body.appendChild(field)
        field.select()
        document.execCommand('copy')
        document.body.removeChild(field)
      }

      setCopied(true)
      if (copyTimer.current) clearTimeout(copyTimer.current)
      copyTimer.current = setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  if (wrongNetwork) {
    return (
      <motion.button
        type="button"
        onClick={() => preferredChain && switchChain({ chainId: preferredChain.id })}
        aria-label={`Switch to ${preferredChain?.name ?? 'a supported network'}`}
        className={cn(
          'flex items-center gap-1.5 rounded-full border border-red-500/50 bg-red-500/10 font-semibold text-red-500 transition-colors hover:bg-red-500/20',
          compact ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-sm'
        )}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        transition={{ type: 'spring', stiffness: 400, damping: 17 }}
      >
        <AlertTriangle className="h-4 w-4" />
        Wrong network
      </motion.button>
    )
  }

  if (!isConnected) {
    return (
      <>
        <motion.button
          type="button"
          onClick={() => setPickerOpen(true)}
          disabled={isConnecting}
          className={cn(
            baseButtonClass,
            compact ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-sm'
          )}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 400, damping: 17 }}
        >
          {isConnecting ? 'Connecting…' : compact ? 'Connect' : 'Connect Wallet'}
        </motion.button>
        <WalletLinkModal open={pickerOpen} onOpenChange={setPickerOpen} />
      </>
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <motion.button
          type="button"
          className={cn(
            baseButtonClass,
            'flex items-center gap-2',
            compact ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-sm'
          )}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 400, damping: 17 }}
        >
          <span className="h-2 w-2 rounded-full bg-white/80" aria-hidden="true" />
          <span className="max-w-[9rem] truncate">{shortAddress(address)}</span>
        </motion.button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" sideOffset={8} className={menuClass}>
        <DropdownMenuLabel className="px-3 py-2 text-xs text-foreground/60">
          <span className="font-medium text-emerald-400">Connected</span>
          <span className="block truncate font-normal">
            {chain?.name ?? `Unsupported network (${chainId ?? 'unknown'})`}
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="my-1 h-px bg-foreground/10" />

        <DropdownMenuItem
          onSelect={(event) => {
            event.preventDefault()
            void copyAddress()
          }}
          className={menuItemClass}
        >
          {copied ? (
            <Check className="h-4 w-4 text-emerald-400" />
          ) : (
            <Copy className="h-4 w-4 opacity-70" />
          )}
          {copied ? 'Address copied' : 'Copy address'}
        </DropdownMenuItem>

        <DropdownMenuSub>
          <DropdownMenuSubTrigger className={menuItemClass}>
            <Network className="h-4 w-4 opacity-70" />
            Network
            <span className="ml-auto max-w-[7rem] truncate text-xs text-foreground/50">
              {chain?.name}
            </span>
            <ChevronDown className="h-3.5 w-3.5 opacity-70" />
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent className={menuClass}>
            {chains.map((item) => (
              <DropdownMenuItem
                key={item.id}
                onSelect={() => switchChain({ chainId: item.id })}
                className={menuItemClass}
              >
                {item.name}
                {item.id === chain?.id && (
                  <Check className="ml-auto h-4 w-4 text-emerald-400" />
                )}
              </DropdownMenuItem>
            ))}
          </DropdownMenuSubContent>
        </DropdownMenuSub>

        <DropdownMenuSeparator className="my-1 h-px bg-foreground/10" />
        <DropdownMenuItem
          onSelect={() => disconnect()}
          className={cn(menuItemClass, 'text-red-500 focus:bg-red-500/10 data-[highlighted]:bg-red-500/10')}
        >
          <LogOut className="h-4 w-4" />
          Disconnect
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
