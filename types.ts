
export interface GeneratedWidgetCode {
  reviewCount: number;
  averageRating: number;
  placeId: string;
  widgetHTML: string;
  widgetCSS: string;
  widgetJS: string;
  serverlessFunctionJS: string;
}

export interface UserLocation {
  latitude: number;
  longitude: number;
}
