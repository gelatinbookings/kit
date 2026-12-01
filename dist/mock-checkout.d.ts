/** Stands in for Stripe's checkout, which needs live keys. Stripe's frame is always light. */
export declare function MockCheckoutFrame({ total, onComplete }: {
    total: string;
    onComplete: () => void;
}): import("react").JSX.Element;
