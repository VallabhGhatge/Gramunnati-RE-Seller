export interface SplashItem {
  id: string;
  titleKey: string;
  highlightedTextKey: string;
  trailingTitleKey?: string;
  subtitleKey?: string;
  descriptionKey?: string;
  backgroundColor: string;
  textColor: string;
  image: any;
  showWeather?: boolean;
  factTextKey?: string;
  factDetailKey?: string;
}

export const splashData: SplashItem[] = [
  {
    id: '1',
    titleKey: 'splash.slide1.title',
    highlightedTextKey: 'splash.slide1.highlightedText',
    subtitleKey: 'splash.slide1.subtitle',
    backgroundColor: '#000000',
    textColor: '#ffffff',
    image: require('../assets/splash1.jpg'),
    factTextKey: 'splash.slide1.factText',
    factDetailKey: 'splash.slide1.factDetail'
  },
  {
    id: '2',
    titleKey: 'splash.slide2.title',
    highlightedTextKey: 'splash.slide2.highlightedText',
    trailingTitleKey: 'splash.slide2.trailingTitle',
    subtitleKey: 'splash.slide2.subtitle',
    descriptionKey: 'splash.slide2.description',
    backgroundColor: '#000000',
    textColor: '#000000',
    image: require('../assets/splash.png'),
    showWeather: true,
    factTextKey: 'splash.slide2.factText',
    factDetailKey: 'splash.slide2.factDetail'
  }
]; 