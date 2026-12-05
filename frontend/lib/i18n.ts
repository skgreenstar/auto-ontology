// SPDX-FileCopyrightText: Copyright (c) 2026 skgreenstar
// SPDX-License-Identifier: Apache-2.0

'use client';

import { useCallback, useEffect, useSyncExternalStore } from 'react';

export type Locale = 'en' | 'ko';

export const LOCALE_STORAGE_KEY = 'ao-locale';

const isLocale = (value: string | null): value is Locale => value === 'en' || value === 'ko';

let memoryLocale: Locale | null = null;

export const getStoredLocale = (): Locale => {
	if (memoryLocale) return memoryLocale;
	if (typeof window === 'undefined') return 'en';
	try {
		const stored = localStorage.getItem(LOCALE_STORAGE_KEY);
		return isLocale(stored) ? stored : 'en';
	} catch {
		return 'en';
	}
};

const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

const subscribe = (onChange: () => void) => {
	listeners.add(onChange);
	const handleStorage = (event: StorageEvent) => {
		if (event.key === LOCALE_STORAGE_KEY) {
			memoryLocale = isLocale(event.newValue) ? event.newValue : 'en';
			onChange();
		}
	};
	window.addEventListener('storage', handleStorage);
	return () => {
		listeners.delete(onChange);
		window.removeEventListener('storage', handleStorage);
	};
};

const applyLocale = (locale: Locale) => {
	if (typeof document !== 'undefined') {
		document.documentElement.lang = locale;
	}
};

/**
 * Shared EN/KO locale preference persisted in localStorage.
 * Mirrors `lib/theme.ts` so every client component updates immediately without a reload.
 */
export const useLocale = (): [Locale, (next: Locale) => void] => {
	const locale = useSyncExternalStore(subscribe, getStoredLocale, () => 'en' as Locale);

	useEffect(() => {
		applyLocale(locale);
	}, [locale]);

	const setLocale = useCallback((next: Locale) => {
		memoryLocale = next;
		try {
			localStorage.setItem(LOCALE_STORAGE_KEY, next);
		} catch {
			// Storage unavailable: keep in memory for the current session.
		}
		applyLocale(next);
		notify();
	}, []);

	return [locale, setLocale];
};

/**
 * Exact-string English → Korean dictionary used for dynamic labels
 * (breadcrumbs, navigation items, feature flags, search types, buttons, empty states).
 */
export const KO_MESSAGES: Record<string, string> = {
	// Primary Navigation & Breadcrumbs
	Chat: '채팅',
	Discovery: '탐색',
	Glossary: '용어집',
	Analysis: '분석',
	Exploration: '그래프 탐색',
	Data: '데이터',
	Analytics: '통계',
	Settings: '설정',
	Account: '계정',

	// Settings Navigation
	Connections: '연결',
	Zones: '영역',
	Tags: '태그',
	Rules: '규칙',
	'Semantic Input': '시맨틱 입력',
	Users: '사용자',
	'Single Sign-On': '싱글 사인온',
	'Import / Export': '가져오기 / 내보내기',
	Management: '관리',

	// User Menu
	'User menu': '사용자 메뉴',
	'API Tokens': 'API 토큰',
	Mode: '테마',
	Light: '라이트',
	Dark: '다크',
	Default: '시스템 기본',
	'Sign out': '로그아웃',
	'Signing out…': '로그아웃 중…',
	Version: '버전',

	// Global Search & Discovery
	'Search Auto Ontology': 'Auto Ontology 검색',
	'Search Auto Ontology (⌘/)': 'Auto Ontology 검색 (⌘/)',
	'Search…': '검색…',
	Search: '검색',
	'Clear search': '검색어 지우기',
	'Advanced Search': '고급 검색',
	'Search Is Unavailable': '검색을 사용할 수 없습니다',
	'Try Again': '다시 시도',
	'No Results Match Your Search': '검색 결과가 없습니다',
	"Don't give up, search harder!": '다른 키워드나 필터로 다시 검색해 보세요.',
	'Find terms, attributes, analyses and catalog objects by name, description or synonym.':
		'이름, 설명 또는 동의어로 용어, 속성, 분석 및 카탈로그 개체를 찾아보세요.',
	All: '전체',
	Term: '용어',
	Terms: '용어',
	'Column Attribute': '컬럼 속성',
	'Column Attributes': '컬럼 속성',
	'SQL Attribute': 'SQL 속성',
	'SQL Attributes': 'SQL 속성',
	Analyses: '분석',
	'PQL Analysis': 'PQL 분석',
	'PQL Analyses': 'PQL 분석',
	Database: '데이터베이스',
	Databases: '데이터베이스',
	Schema: '스키마',
	Schemas: '스키마',
	Table: '테이블',
	Tables: '테이블',
	View: '뷰',
	Views: '뷰',
	Column: '컬럼',
	Columns: '컬럼',
	Tag: '태그',

	// Login
	Email: '이메일',
	Password: '비밀번호',
	'Sign in': '로그인',
	'Signing in…': '로그인 중…',
	'Sign In with SSO': 'SSO로 로그인',
	'Sign In with Password': '비밀번호로 로그인',
	'Back to SSO': 'SSO 로그인으로 돌아가기',
	'Invalid email or password.': '이메일 또는 비밀번호가 올바르지 않습니다.',

	// Chat
	'New Chat': '새 채팅',
	'Ask a Question…': '질문을 입력하세요…',
	'Send message': '메시지 전송',
	'Stop generation': '생성 중지',
	'No Conversations Yet': '아직 대화가 없습니다',
	Rename: '이름 변경',
	Delete: '삭제',
	'Delete Conversation': '대화 삭제',
	'Are you sure you want to delete this conversation? This action cannot be undone.':
		'이 대화를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.',
	'Semantic Layer Not Ready': '시맨틱 레이어가 준비되지 않았습니다',
	"The semantic layer hasn't been created yet, so I can't answer questions.":
		'시맨틱 레이어가 아직 생성되지 않아 질문에 답변할 수 없습니다. 설정 → 관리에서 시맨틱 컴파일을 활성화하세요.',
	'Ask a question about your data': '데이터에 대해 무엇이든 질문해 보세요',
	'Toggle sidebar': '사이드바 열기/닫기',
	'Conversation options': '대화 옵션',

	// Common Actions & Modals
	Create: '생성',
	Edit: '편집',
	Save: '저장',
	'Saving…': '저장 중…',
	'Save Changes': '변경 사항 저장',
	Cancel: '취소',
	Close: '닫기',
	Next: '다음',
	Back: '이전',
	Reset: '초기화',
	Filter: '필터',
	'Filter By': '필터 기준',
	'Sort By': '정렬 기준',
	Apply: '적용',
	Confirm: '확인',
	Name: '이름',
	Description: '설명',
	Owners: '소유자',
	Owner: '소유자',
	Certification: '인증 상태',
	Certified: '인증됨',
	'Related Terms': '관련 용어',
	Disabled: '비활성화됨',
	Enabled: '활성화됨',
	'No description': '설명이 없습니다',
	'Nothing to filter by': '필터 항목이 없습니다',
	'No matches': '일치하는 항목이 없습니다',
	'Search filter options': '필터 옵션 검색',

	// Zones Settings
	'Create New Zone': '새 영역 만들기',
	'No Zones Found': '등록된 영역이 없습니다',
	'Edit Zone': '영역 편집',
	'Create Zone': '영역 생성',
	Info: '기본 정보',
	'Data to Connect': '연결할 데이터',
	'Zone Name': '영역 이름',
	'A zone with this name already exists': '같은 이름의 영역이 이미 존재합니다',
	'Optional Description': '설명 (선택 사항)',
	'Choose data to connect for this zone.': '이 영역에 연결할 데이터를 선택하세요.',
	'Delete Zone': '영역 삭제',

	// Management & Semantic Compilation
	"Turn features on or off for the whole instance. A change is saved immediately and overrides the deployment's environment and defaults.":
		'인스턴스 전체의 기능을 켜거나 끕니다. 변경 사항은 즉시 저장되며 배포 환경 변수 및 기본값을 재정의합니다.',
	'Catalog Ingest': '카탈로그 수집',
	'Semantic Layer': '시맨틱 레이어',
	'Semantic Compilation': '시맨틱 컴파일',
	Agent: '에이전트',
	Retrieval: '검색 및 추론',
	'When enabled, the ingestion service compiles the semantic layer for every connected database on startup and once every 24 hours. Enabling it also triggers a compilation run immediately.':
		'활성화하면 수집 서비스가 시작 시 및 24시간마다 연결된 모든 데이터베이스의 시맨틱 레이어를 컴파일합니다. 활성화하는 즉시 컴파일이 실행됩니다.',
	'Enable Semantic Compilation': '시맨틱 컴파일 활성화',
	'Running on the 24h schedule.': '24시간 주기로 실행 중입니다.',
	'Currently off.': '현재 꺼져 있습니다.',
	'Please connect any data source': '먼저 데이터 소스를 연결해 주세요',
	'Semantic compilation is running': '시맨틱 컴파일이 실행 중입니다',
	'Semantic compilation failed': '시맨틱 컴파일에 실패했습니다',
	'Semantic compilation is ready': '시맨틱 컴파일이 준비되었습니다',
	'Reset Semantic Layer': '시맨틱 레이어 초기화',
	'Deletes the semantic layer for every database, and rebuild it from scratch.':
		'모든 데이터베이스의 시맨틱 레이어를 삭제하고 처음부터 다시 생성합니다.',
	'This deletes the semantic layer and a rebuild will be triggered.':
		'시맨틱 레이어를 삭제하고 재컴파일을 시작합니다.',
	'Semantic layer reset started — it runs in the background.':
		'시맨틱 레이어 초기화를 시작했습니다 — 백그라운드에서 실행됩니다.',
	'Failed to reset the semantic layer. Please try again.':
		'시맨틱 레이어 초기화에 실패했습니다. 다시 시도해 주세요.',
	'SQL Query Timeout': 'SQL 쿼리 타임아웃',
	'Failed to update setting. Please try again.': '설정 저장에 실패했습니다. 다시 시도해 주세요.',

	// Feature Flag Names & Descriptions
	'Data Profiling': '데이터 프로파일링',
	'Records whether each column is unique, and its distinct ratio.':
		'각 컬럼의 고유성 여부와 고유값 비율을 기록합니다.',
	'Columns Sample Values': '컬럼 샘플 값 수집',
	'Captures sample values per column for descriptions and enum-like fields.':
		'컬럼 설명 및 열거형 필드 파악을 위해 컬럼별 샘플 값을 수집합니다.',
	'Distinct Column Sample Values': '컬럼 고유값 탐색',
	'Captures the distinct value set per column to detect enum-like fields.':
		'열거형 필드를 탐지하기 위해 컬럼별 고유값 집합을 수집합니다.',
	'Description Generation': '설명 자동 생성',
	'LLM writes descriptions for tables and columns.':
		'LLM이 테이블과 컬럼에 대한 설명을 자동으로 작성합니다.',
	'Date Time Fields - Date Format': '날짜/시간 필드 포맷 감지',
	'Detects date/time columns and infers their stored format.':
		'날짜/시간 컬럼을 감지하고 저장된 형식을 추론합니다.',
	'PII Detection': '개인정보(PII) 탐지',
	'Rules-first classification of columns as PII, with an LLM fallback.':
		'규칙 우선으로 개인정보(PII) 컬럼을 분류하고, 판단이 어려운 경우 LLM으로 보완합니다.',
	'SQL Attribute - Table Aggregations': 'SQL 속성 - 테이블 집계',
	'Rolls table field formulas into common ontology-level aggregations.':
		'테이블 컬럼 수식을 공통 온톨로지 수준 집계 지표로 생성합니다.',
	'SQL Attribute Based on SQL History': '쿼리 이력 기반 SQL 속성 생성',
	"Builds SQL attributes from users' SQL history.":
		'사용자의 SQL 쿼리 이력에서 SQL 속성을 추출합니다.',
	'Junction Tables Identification': '연결(Junction) 테이블 식별',
	'Detects many-to-many junction tables.': '다대다(N:M) 연결 테이블을 자동으로 감지합니다.',
	'Bridge Tables to SQL Attribute': '브릿지 테이블 SQL 속성 변환',
	'Builds sql attributes for tables with two fk columns.':
		'외래 키 컬럼이 2개인 브릿지 테이블에 대한 SQL 속성을 생성합니다.',
	'Terms Families': '용어 패밀리 그룹화',
	'Groups terms by common structure.': '공통 구조를 가진 용어들을 패밀리로 묶습니다.',
	'Validate Semantic Foreign Keys Relations': '시맨틱 외래 키 관계 검증',
	'Queries the warehouse to confirm inferred foreign keys: value probes on key columns and a join check before an inferred FK is stored.':
		'추론된 외래 키를 저장하기 전에 실제 DB에서 키 컬럼 값 비교 및 조인 테스트로 검증합니다.',
	'Custom Analysis': '사용자 정의 분석',
	'SQL snippets across tables.': '여러 테이블에 걸친 저장된 SQL 분석 스니펫을 지원합니다.',
	'Master switch for running semantic compilation at all.':
		'시맨틱 컴파일 전체 실행을 제어하는 마스터 스위치입니다.',
	'Visualize Query Results': '쿼리 결과 시각화',
	'Graph, indicator and table views of the sql result.':
		'SQL 결과를 그래프, 지표, 테이블 형태로 시각화합니다.',
	'Kumo Prediction': 'Kumo 예측 기능',
	'Predictive questions via KumoRFM.': 'KumoRFM을 통한 예측형 질의응답을 활성화합니다.',
	'Verify Conversation Memory': '대화 메모리 검증',
	'Double-checks memory built from past conversations against the original turns. Slower builds.':
		'과거 대화에서 구축한 메모리를 원문 대화 턴과 교차 검증합니다. (빌드 속도 저하)',

	// Exploration
	'Switch to Data Objects': '데이터 개체 보기로 전환',
	'Switch to Semantic Objects': '시맨틱 개체 보기로 전환',
	'Data Objects': '데이터 개체',
	'Semantic Objects': '시맨틱 개체',
	'All Databases': '모든 데이터베이스',

	// Glossary / Terms & Data
	'Create Term': '용어 만들기',
	'New Term': '새 용어',
	'No Terms Found': '등록된 용어가 없습니다',
	'No Data Sources Connected': '연결된 데이터 소스가 없습니다',
	'No Databases Found': '데이터베이스가 없습니다',

	// Discovery
	'Save as Rule': '규칙으로 저장',
	'Create Rule': '규칙 만들기',
	'Filters': '필터',
	'Reset Filters': '필터 초기화',
	'Object Types': '개체 유형',
	'Search In': '검색 대상',
	'Include Descriptions': '설명 포함',
	'Untagged': '태그 없음',
};

export const translateText = (locale: Locale, text: string): string => {
	if (locale === 'en') return text;
	return KO_MESSAGES[text] ?? text;
};

/**
 * Convenience hook returning the current locale, setter, toggle, and translator `tx`.
 * `tx('English text')` returns the Korean translation when locale is `'ko'`, or the
 * original English string otherwise.
 */
export const useTranslation = () => {
	const [locale, setLocale] = useLocale();

	const toggleLocale = useCallback(() => {
		setLocale(locale === 'ko' ? 'en' : 'ko');
	}, [locale, setLocale]);

	const tx = useCallback(
		(english: string, koreanOverride?: string): string => {
			if (locale === 'en') return english;
			return koreanOverride ?? KO_MESSAGES[english] ?? english;
		},
		[locale],
	);

	return { locale, setLocale, toggleLocale, tx };
};
