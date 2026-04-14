import { useState, useRef, useEffect, KeyboardEvent } from 'react'

type Currency = 'CNY' | 'AUD' | 'JPY' | 'USD'

const API_URL = 'https://api.frankfurter.dev/v1/latest'
const STORAGE_KEY = 'toolbox-exchange-rates'
const TARGET_CURRENCIES: Currency[] = ['CNY', 'AUD', 'JPY', 'USD']

const DEFAULT_RATES: Record<Currency, number> = {
  CNY: 1,
  AUD: 0.21,
  JPY: 23.39,
  USD: 0.15,
}

function formatValue(value: number): string {
  return value.toFixed(2)
}

function getTodayDate(): string {
  return new Date().toISOString().split('T')[0]
}

interface StoredData {
  date: string
  rates: Record<Currency, number>
}

function loadFromStorage(): StoredData | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) return JSON.parse(stored)
  } catch {}
  return null
}

function saveToStorage(date: string, rates: Record<Currency, number>) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ date, rates }))
}

async function fetchRatesFromAPI() {
  try {
    const response = await fetch(`${API_URL}?base=CNY&symbols=AUD,JPY,USD`)
    if (!response.ok) return null
    const data = await response.json()
    return {
      CNY: 1,
      AUD: data.rates.AUD ?? DEFAULT_RATES.AUD,
      JPY: data.rates.JPY ?? DEFAULT_RATES.JPY,
      USD: data.rates.USD ?? DEFAULT_RATES.USD,
    }
  } catch {
    return null
  }
}

export default function ExchangeRate() {
  const [baseCurrency, setBaseCurrency] = useState<Currency>('CNY')
  const [editingCurrency, setEditingCurrency] = useState<Currency | null>(null)
  const [rates, setRates] = useState<Record<Currency, number>>(DEFAULT_RATES)
  const [dataDate, setDataDate] = useState<string>('')
  const [isStale, setIsStale] = useState(false)
  const [inputs, setInputs] = useState<Record<Currency, string>>({
    CNY: '1.00',
    AUD: formatValue(DEFAULT_RATES.AUD),
    JPY: formatValue(DEFAULT_RATES.JPY),
    USD: formatValue(DEFAULT_RATES.USD),
  })
  const inputRefs = useRef<Record<Currency, HTMLInputElement | null>>({
    CNY: null, AUD: null, JPY: null, USD: null,
  })

  useEffect(() => {
    const today = getTodayDate()
    fetchRatesFromAPI().then((newRates) => {
      if (newRates) {
        setRates(newRates)
        setDataDate(today)
        saveToStorage(today, newRates)
        syncInputsFromRates(newRates)
        setIsStale(false)
      }
    })
  }, [])

  const syncInputsFromRates = (newRates: Record<Currency, number>) => {
    setInputs({
      CNY: formatValue(newRates.CNY),
      AUD: formatValue(newRates.AUD),
      JPY: formatValue(newRates.JPY),
      USD: formatValue(newRates.USD),
    })
  }

  const handleBaseChange = (currency: Currency) => {
    setBaseCurrency(currency)
    const baseRate = rates[currency]
    const updated: Record<Currency, string> = {} as Record<Currency, string>
    TARGET_CURRENCIES.forEach((curr) => {
      updated[curr] = formatValue(rates[curr] / baseRate)
    })
    setInputs(updated)
  }

  const handleInputChange = (currency: Currency, value: string) => {
    setInputs((prev) => ({ ...prev, [currency]: value }))
  }

  const syncInputs = () => {
    const editing = editingCurrency
    if (!editing) return
    const newValue = parseFloat(inputs[editing])
    if (isNaN(newValue) || newValue <= 0) {
      setInputs((prev) => ({ ...prev, [editing]: formatValue(rates[editing]) }))
      setEditingCurrency(null)
      return
    }
    const ratio = rates[editing] / newValue
    const updated: Record<Currency, string> = {} as Record<Currency, string>
    TARGET_CURRENCIES.forEach((curr) => {
      updated[curr] = curr === editing 
        ? formatValue(newValue) 
        : formatValue(rates[curr] / ratio)
    })
    setInputs(updated)
    setEditingCurrency(null)
  }

  const handleInputKeyDown = (e: KeyboardEvent<HTMLInputElement>, currency: Currency) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      setEditingCurrency(currency)
      syncInputs()
    }
  }

  const handleInputBlur = () => syncInputs()

  const handleInputFocus = (currency: Currency) => {
    setEditingCurrency(currency)
    setTimeout(() => inputRefs.current[currency]?.select(), 0)
  }

  return (
    <div className="exchange-container">
      <div className="exchange-list">
        {TARGET_CURRENCIES.map((currency) => (
          <div key={currency} className="exchange-row">
            <button
              className={`exchange-currency ${baseCurrency === currency ? 'is-base' : ''}`}
              onClick={() => handleBaseChange(currency)}
            >
              {currency}
            </button>
            <input
              ref={(el) => { inputRefs.current[currency] = el }}
              type="text"
              className="exchange-value"
              value={inputs[currency]}
              onChange={(e) => handleInputChange(currency, e.target.value)}
              onKeyDown={(e) => handleInputKeyDown(e, currency)}
              onFocus={() => handleInputFocus(currency)}
              onBlur={handleInputBlur}
            />
          </div>
        ))}
      </div>
      <div className={`exchange-date ${isStale ? 'stale' : ''}`}>
        {dataDate}
      </div>
    </div>
  )
}