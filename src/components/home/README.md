# Home Screen Components

This directory contains all the components used in the Home Screen dashboard.

## Components

### 1. PageIndicator
Displays page indicators with a square for current page and dots for other pages.

**Props:**
- `currentPage: number` - Current page number
- `totalPages: number` - Total number of pages

### 2. RevenueHeader
Displays the total revenue amount and period selector.

**Props:**
- `totalRevenue: number` - Total revenue amount
- `period: string` - Current selected period
- `onPeriodPress?: () => void` - Callback for period selector press

### 3. RevenueChart
Displays a line chart showing revenue data over time.

**Props:**
- `data: RevenueData[]` - Array of revenue data points
- `currentValue?: number` - Current month's revenue value

### 4. SimpleRevenueChart
A fallback chart component that doesn't rely on external libraries.

**Props:**
- `data: RevenueData[]` - Array of revenue data points
- `currentValue?: number` - Current month's revenue value

### 5. StoreOverviewCard
Individual card displaying store metrics with background icons.

**Props:**
- `data: StoreOverviewCard` - Card data object
- `onActionPress?: () => void` - Callback for action button press
- `onFilterPress?: () => void` - Callback for filter button press

### 6. StoreOverviewSection
Container component that displays all store overview cards.

**Props:**
- `data: StoreOverviewCard[]` - Array of card data objects
- `onCardActionPress?: (cardId: string) => void` - Callback for card action press
- `onCardFilterPress?: (cardId: string) => void` - Callback for card filter press

## Data Types

### RevenueData
```typescript
interface RevenueData {
  month: string;
  value: number;
  isCurrent?: boolean;
}
```

### StoreOverviewCard
```typescript
interface StoreOverviewCard {
  id: string;
  title: string;
  value: string;
  actionText: string;
  filterText: string;
  icon: string;
  color: string;
}
```

## Usage

```typescript
import {
  PageIndicator,
  RevenueHeader,
  SimpleRevenueChart,
  StoreOverviewSection,
} from '../components/home';
import { mockHomeData } from '../data/homeData';

// In your component
<PageIndicator currentPage={1} totalPages={3} />
<RevenueHeader
  totalRevenue={mockHomeData.totalRevenue}
  period="This Year"
  onPeriodPress={() => console.log('Period pressed')}
/>
<SimpleRevenueChart
  data={mockHomeData.revenueData}
  currentValue={23000}
/>
<StoreOverviewSection
  data={mockHomeData.storeOverview}
  onCardActionPress={(cardId) => console.log('Card action:', cardId)}
  onCardFilterPress={(cardId) => console.log('Card filter:', cardId)}
/>
```

## Mock Data

Mock data is available in `src/data/homeData.ts` and includes:
- Revenue data for 12 months
- Store overview cards for active products, inactive products, and total orders
- Configurable periods and values

## Styling

All components use the theme colors defined in `src/theme/colors.ts` and follow the design system established in the project.
