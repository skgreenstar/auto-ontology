// SPDX-FileCopyrightText: Copyright (c) 2026 skgreenstar
// SPDX-License-Identifier: Apache-2.0

'use client';

import { useLocale, type Locale } from '@/lib/i18n';

const OPTIONS: readonly { value: Locale; label: string }[] = [
	{ value: 'en', label: 'EN' },
	{ value: 'ko', label: '한국어' },
];

/** Segmented English / Korean toggle rendered in the top bar and login page. */
export const LanguageToggle = ({ className = '' }: { className?: string }) => {
	const [locale, setLocale] = useLocale();

	return (
		<div
			role="group"
			aria-label="Language"
			className={`inline-flex items-center rounded-full border border-zinc-200 bg-surface-system p-0.5 font-sf text-xs dark:border-zinc-700 dark:bg-zinc-900 ${className}`}
		>
			{OPTIONS.map((option) => {
				const active = locale === option.value;
				return (
					<button
						key={option.value}
						type="button"
						aria-pressed={active}
						onClick={() => setLocale(option.value)}
						className={`rounded-full px-2.5 py-1 font-semibold transition-colors ${
							active
								? 'bg-action-selected text-action'
								: 'text-secondary hover:text-heading'
						}`}
					>
						{option.label}
					</button>
				);
			})}
		</div>
	);
};
