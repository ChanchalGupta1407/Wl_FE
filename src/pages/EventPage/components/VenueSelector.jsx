import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../../features/BookingOverview/ui/select';
import { labelClass } from './formTokens';
import LocationSelector from '../../../components/common/LocationSelector';

const VenueSelector = ({
  venueSelection,
  onVenueSelectionChange,
  shouldShowWorkspaceVenueSelector,
  selectedWorkspacePrefill,
  partnerVenues,
  formData,
  onPartnerVenuePick,
  onFieldChange,
  inputClass,
  isSelectedWorkspaceVenueLocked,
  isFieldLocked,
  onLocationChange,
}) => (
  <>
    <div className="md:col-span-1">
      <span className={labelClass}>
        Venue <span className="text-red-500">*</span>
      </span>
      <Select value={venueSelection} onValueChange={onVenueSelectionChange} variant="modern">
        <SelectTrigger className={inputClass}>
          <SelectValue placeholder="Select venue flow" />
        </SelectTrigger>
        <SelectContent>
          {shouldShowWorkspaceVenueSelector && (
            <SelectItem value="selected-workspace">
              {selectedWorkspacePrefill?.venueName || 'Selected Workspace'}
            </SelectItem>
          )}
          {!shouldShowWorkspaceVenueSelector && partnerVenues.length > 0 && (
            <SelectItem value="partner-venue">Choose Partner Venue</SelectItem>
          )}
          <SelectItem value="direct-entry">Enter Manually</SelectItem>
        </SelectContent>
      </Select>
    </div>

    {!shouldShowWorkspaceVenueSelector && venueSelection === 'partner-venue' ? (
      <div className="md:col-span-1">
        <span className={labelClass}>
          Partner Venue <span className="text-red-500">*</span>
        </span>
        <Select
          value={formData.venueId || undefined}
          onValueChange={onPartnerVenuePick}
          variant="modern"
        >
          <SelectTrigger className={inputClass}>
            <SelectValue placeholder="Search and select a venue" />
          </SelectTrigger>
          <SelectContent>
            {partnerVenues.map((venue) => (
              <SelectItem key={venue.value} value={venue.value}>
                {venue.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    ) : (
      <div className="md:col-span-1">
        <label htmlFor="event-venue-name" className={labelClass}>
          Venue Name <span className="text-red-500">*</span>
        </label>
        <input
          id="event-venue-name"
          type="text"
          name="venueName"
          required
          value={
            venueSelection === 'selected-workspace'
              ? selectedWorkspacePrefill?.venueName || formData.venueName
              : formData.venueName
          }
          onChange={onFieldChange}
          disabled={isSelectedWorkspaceVenueLocked}
          placeholder="Enter venue name"
          className={`${inputClass} ${
            isSelectedWorkspaceVenueLocked ? 'cursor-not-allowed bg-slate-100 text-slate-500' : ''
          }`}
        />
      </div>
    )}

    <div className="md:col-span-1">
      <label htmlFor="event-location-search" className={labelClass}>
        Location <span className="text-red-500">*</span>
      </label>
      <input
        id="event-location-search"
        type="text"
        name="locationSearch"
        required
        value={formData.locationSearch}
        onChange={onFieldChange}
        disabled={isFieldLocked(formData.locationSearch)}
        placeholder="Search cafe, venue, or area"
        className={`${inputClass} ${
          isFieldLocked(formData.locationSearch)
            ? 'cursor-not-allowed bg-slate-100 text-slate-500'
            : ''
        }`}
      />
    </div>

    <div className="md:col-span-1">
      <label htmlFor="event-full-address" className={labelClass}>
        Complete Address <span className="text-red-500">*</span>
      </label>
      <input
        id="event-full-address"
        type="text"
        name="fullAddress"
        required
        value={formData.fullAddress}
        onChange={onFieldChange}
        disabled={isFieldLocked(formData.fullAddress)}
        placeholder="Complete address (Street, Area, Landmark)"
        className={`${inputClass} ${
          isFieldLocked(formData.fullAddress)
            ? 'cursor-not-allowed bg-slate-100 text-slate-500'
            : ''
        }`}
      />
    </div>

    {/*
      Spans the full form width: LocationSelector renders three stacked selects inside a single
      cell, so confining it to one column left Country/State/City in a tall narrow stack with a
      ragged column of dead space beside it. As a full-width row it lays out as three side-by-side
      selects from sm: up, and the fields after it pair off cleanly again.
    */}
    <div className="md:col-span-2">
      <LocationSelector
        className="sm:grid-cols-3"
        idPrefix="event-venue"
        selectedCountry={formData.country}
        selectedState={formData.state}
        selectedCity={formData.city}
        onCountryChange={(val) => onLocationChange('country', val)}
        onStateChange={(val) => onLocationChange('state', val)}
        onCityChange={(val) => onLocationChange('city', val)}
        disabled={isFieldLocked(formData.city) || isFieldLocked(formData.state)}
      />
    </div>

    <div className="md:col-span-1">
      <label htmlFor="event-postal-code" className={labelClass}>
        Zip/Postal Code <span className="text-red-500">*</span>
      </label>
      <input
        id="event-postal-code"
        type="text"
        name="postalCode"
        required
        value={formData.postalCode}
        onChange={onFieldChange}
        inputMode="numeric"
        pattern="[0-9]{6}"
        maxLength={6}
        disabled={isFieldLocked(formData.postalCode)}
        placeholder="6-digit postal code"
        className={`${inputClass} ${
          isFieldLocked(formData.postalCode) ? 'cursor-not-allowed bg-slate-100 text-slate-500' : ''
        }`}
      />
    </div>

    <div>
      <label htmlFor="event-capacity" className={labelClass}>
        Available Seats <span className="text-red-500">*</span>
      </label>
      <input
        id="event-capacity"
        type="number"
        name="capacity"
        min="1"
        required
        value={formData.capacity}
        onChange={onFieldChange}
        placeholder="e.g. 30"
        className={inputClass}
      />
    </div>
  </>
);

export default VenueSelector;
