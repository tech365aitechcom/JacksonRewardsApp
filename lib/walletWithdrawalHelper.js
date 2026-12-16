export const COINS_PER_DOLLAR_DEFAULT = 100;

export function getCoinsPerDollar(settings) {
    if (settings) {
        const rule = settings.conversionRules?.[0];
        if (rule) {
            const coinsPerUnit = rule.coinsPerUnit;
            const currencyAmount = rule.currencyAmount;
            if (coinsPerUnit > 0 && currencyAmount > 0) {
                return coinsPerUnit / currencyAmount;
            }
            if (rule.coinsPerDollar > 0) {
                return rule.coinsPerDollar;
            }
        }
        const defaultRule = settings.defaultRule;
        if (defaultRule && defaultRule.coinsPerDollar > 0) {
            return defaultRule.coinsPerDollar;
        }
    }
    return COINS_PER_DOLLAR_DEFAULT;
}

export function coinsToDollars(coins, coinsPerDollar) {
    if (!coinsPerDollar || coinsPerDollar <= 0) return 0;
    return coins / coinsPerDollar;
}

export function dollarsToCoins(dollars, coinsPerDollar) {
    if (!coinsPerDollar || coinsPerDollar <= 0) return 0;
    return Math.floor(dollars * coinsPerDollar);
}

export function validateWithdrawalAmount(amount, coinBalance, method, coinsPerDollar) {
    const errors = {};

    if (!amount || isNaN(amount)) {
        errors.amount = 'Please enter a valid amount';
        return errors;
    }

    const minAmount = method?.minAmount ?? 5;
    const maxAmount = method?.maxAmount ?? 100;

    if (amount < minAmount) {
        errors.amount = `Minimum withdrawal amount is $${minAmount}.`;
        return errors;
    }

    if (amount > maxAmount) {
        errors.amount = `Maximum withdrawal amount is $${maxAmount}.`;
        return errors;
    }

    const balanceInDollars = coinsToDollars(coinBalance, coinsPerDollar);
    if (amount > balanceInDollars) {
        errors.amount = `Amount exceeds available balance ($${balanceInDollars.toFixed(2)}).`;
        return errors;
    }

    return errors;
}

export function getWithdrawalLimitText(method) {
    const minAmount = method?.minAmount ?? 5;
    const maxAmount = method?.maxAmount ?? 100;
    return `Enter between $${minAmount} and $${maxAmount}`;
}