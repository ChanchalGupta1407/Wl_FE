import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../../features/BookingOverview/ui/select';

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
}) => (
  <>
    <div className="md:col-span-1">
      <span className="mb-2 block text-sm font-semibold text-slate-700">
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
        <span className="mb-2 block text-sm font-semibold text-slate-700">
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
        <label
          htmlFor="event-venue-name"
          className="mb-2 block text-sm font-semibold text-slate-700"
        >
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
      <label
        htmlFor="event-location-search"
        className="mb-2 block text-sm font-semibold text-slate-700"
      >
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
      <label
        htmlFor="event-full-address"
        className="mb-2 block text-sm font-semibold text-slate-700"
      >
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

    <div>
      <label htmlFor="event-city" className="mb-2 block text-sm font-semibold text-slate-700">
        City <span className="text-red-500">*</span>
      </label>
      <input
        id="event-city"
        type="text"
        name="city"
        required
        value={formData.city}
        onChange={onFieldChange}
        disabled={isFieldLocked(formData.city)}
        placeholder="City"
        className={`${inputClass} ${
          isFieldLocked(formData.city) ? 'cursor-not-allowed bg-slate-100 text-slate-500' : ''
        }`}
      />
    </div>

    <div>
      <label htmlFor="event-state" className="mb-2 block text-sm font-semibold text-slate-700">
        State <span className="text-red-500">*</span>
      </label>
      <input
        id="event-state"
        type="text"
        name="state"
        required
        value={formData.state}
        onChange={onFieldChange}
        disabled={isFieldLocked(formData.state)}
        placeholder="State"
        className={`${inputClass} ${
          isFieldLocked(formData.state) ? 'cursor-not-allowed bg-slate-100 text-slate-500' : ''
        }`}
      />
    </div>

    <div className="md:col-span-1">
      <label
        htmlFor="event-postal-code"
        className="mb-2 block text-sm font-semibold text-slate-700"
      >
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
      <label htmlFor="event-capacity" className="mb-2 block text-sm font-semibold text-slate-700">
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
