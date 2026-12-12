/* The Listing Coordinator California (CRMLS) MLS form sections (caAddress to caAdu),
   of roles/listing-coordinator.html. Generated once by dev/convert/listing.py; edit this file. */
import { vaf, caRadio, caCheck, cafPR } from './listing-fields.jsx';

export function CaAddress({ h }) {
  return (
    <fieldset>
      <legend>Address</legend>
      <div className="lc-form-grid">
        {vaf(h, 'ca-street-no', 'Street No.', '', true, 'text')}
        {vaf(h, 'ca-street-mod', 'Street No. Modifier', '', false, 'text')}
        {vaf(h, 'ca-street-dir', 'Street Direction', '', false, 'select', ['-- Select --', 'N', 'S', 'E', 'W', 'NE', 'NW', 'SE', 'SW'])}
        {vaf(h, 'ca-street-name', 'Street Name', '', true, 'text')}
        {vaf(h, 'ca-street-sfx', 'Street Suffix', '', false, 'select', ['-- Select --', 'Ave', 'Blvd', 'Ct', 'Dr', 'Ln', 'Pl', 'Rd', 'St', 'Ter', 'Way'])}
        {vaf(h, 'ca-unit', 'Unit or Suite No.', '', false, 'text')}
        {vaf(h, 'ca-city', 'City', '', true, 'text')}
        {vaf(h, 'ca-state', 'State', 'California', false, 'text')}
        {vaf(h, 'ca-zip', 'Zip Code', '', true, 'text')}
        {vaf(h, 'ca-zip4', 'Zip Plus 4', '', false, 'text')}
        {vaf(h, 'ca-county', 'County', '', false, 'text')}
        {vaf(h, 'ca-country', 'Country', 'United States Of America', false, 'text')}
        <div className="lc-field"><label>APN</label>{' '}<div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}><input type="text" id="caf-apn" className="lc-rein-input" defaultValue="" />{' '}<button type="button" className="ca-change-btn">Change APN</button></div></div>
      </div>
    </fieldset>
  );
}

export function CaLocation({ h }) {
  return (
    <fieldset>
      <legend>Location</legend>
      <div className="lc-form-grid">
        {vaf(h, 'ca-area', 'Area', '', false, 'select', ['-- Select Area --', 'Los Angeles', 'Hollywood Hills', 'Silver Lake', 'Echo Park', 'Koreatown', 'Hancock Park', 'Los Feliz', 'Atwater Village', 'Eagle Rock', 'Mt. Washington'])}
        <div className="lc-field lc-field-full">
          <div className="ca-map-placeholder"><div style={{ fontSize: '28px', marginBottom: '8px' }}>🗺</div>{' '}<strong>Map / Area Selector</strong><br />{' Select the listing area using the map or dropdown above. '}</div>
        </div>
      </div>
    </fieldset>
  );
}

export function CaStructure({ h }) {
  return (
    <fieldset>
      <legend>Structure Info</legend>
      <div className="lc-form-grid">
        <div className="lc-field"><label>Property Type</label>{' '}<div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><span className="ca-prop-type-badge">SFR</span>{' '}<button type="button" className="ca-change-btn">Change Property Type</button></div></div>
        {vaf(h, 'ca-subtype', 'Property Sub Type', 'Single Family', false, 'select', ['Single Family', 'Condominium', 'Townhouse', 'Mobile/Manufactured', 'Other'])}
        {cafPR(h, 'ca-year-built', 'Year Built', '', '', true)}
        {vaf(h, 'ca-yr-src', 'Source of Year Built', '', false, 'select', ['-- Select --', 'Vendor Enhanced', 'Assessor', 'Owner', 'Other', 'Unknown'])}
        {cafPR(h, 'ca-stories', 'Building No. of Stories', '', '', false)}
        {vaf(h, 'ca-units', 'No. of Units in Complex', '', false, 'number')}
        {vaf(h, 'ca-entry-floor', 'Entry Floor No.', '', false, 'number')}
        {cafPR(h, 'ca-sqft', 'Building / Living Area (sq. ft.)', '', '', true)}
        {vaf(h, 'ca-sqft-src', 'Source of Square Feet', '', false, 'select', ['-- Select --', 'Other', 'Assessor', 'Owner', 'Taped', 'Estimated', 'Public Records', 'Vendor Enhanced'])}
        {cafPR(h, 'ca-beds', 'Total Bedrooms', '', '', true)}
        {vaf(h, 'ca-baths-total', 'Total Bathrooms', '', false, 'number')}
        {cafPR(h, 'ca-baths-full', 'No. of Full Baths', '', '', false)}
        {vaf(h, 'ca-baths-3q', 'No. of 3/4 Baths', '', false, 'number')}
        {vaf(h, 'ca-baths-half', 'No. of 1/2 Baths', '', false, 'number')}
        {caRadio(h, 'ca-attach', 'Attached / Detached', ['Attached', 'Detached/No Common Walls'], '', false)}
        {caCheck(h, 'ca-style', 'Style', ['Spanish', 'California Bungalow', 'Country French', 'A-Frame', 'Cape Cod', 'Craftsman', 'Adobe', 'Chalet', 'Farm House', 'Architectural', 'Colonial', 'Federal', 'Art Deco', 'Contemp. Mediterranean', 'French', 'Arts and Crafts', 'Contemporary', 'French Normandy', 'Bungalow', 'Cottage', 'Garden Condo', 'Cabin', 'Country English'])}
        {caRadio(h, 'ca-pud', 'Planned Unit Development (PUD)', ['Yes', 'No'], 'No', false)}
        {caRadio(h, 'ca-guesthouse', 'Guest House', ['Attached', 'Detached', 'None'], 'None', false)}
        {caCheck(h, 'ca-levels', 'Levels', ['Ground Level', 'Multi Levels', 'Three Or More Levels', 'Two Level'])}
        {caCheck(h, 'ca-security', 'Security', ['None', '24 Hour', 'Automatic Gate', 'Carbon Monoxide Detector(s)', 'Card/Code Access', 'Community', 'Exterior Security Lights', 'Fire and Smoke Detection System', 'Fire Rated Drywall', 'Fire Sprinklers', 'Firewall(s)', 'Gated', 'Gated Community with Guard', 'Guarded', 'Leased', 'Owned', 'Prewired for Alarm System', 'Resident Manager', 'Smoke Detector', 'T.V.', 'Window Bars'])}
        {caCheck(h, 'ca-condition', 'Property Condition', ['Additions/Alter', 'Fixer', 'New Construction', 'No Additions/Alter', 'Repair Cosmetic', 'Repairs Major', 'Tear Down', 'Under Construction', 'Updated/Remodeled', 'Value Mainly In Land'])}
        {caCheck(h, 'ca-windows', 'Windows', ['Awning', 'Bay', 'Blinds', 'Custom Covering', 'Double Pane', 'Drapes/Curtains', 'French', 'Garden', 'Jalousie/Louvered', 'Mini Blinds', 'Plantation Shutters', 'Screens', 'Shutters', 'Skylights', 'Stained or Leaded', 'Tinted', 'Vertical Blinds'])}
        {caCheck(h, 'ca-water', 'Source of Water', ['None', 'District/Public', 'Fire Hydrant', 'In Street', 'Meter on Property', 'Meter Paid/Not In', 'Mutual Water Source', 'Not Available', 'On Bond', 'On Site', 'Other', 'Paid', 'Private', 'Public', 'Public Hook-Up Avail', 'Stock Company', 'Storage Tank(s)', 'Water District', 'Well', 'Well - Shared', 'Well Irrigation Only', 'Well Permit on File'])}
      </div>
    </fieldset>
  );
}

export function CaLand({ h }) {
  return (
    <fieldset>
      <legend>Land / Lot Info</legend>
      <div className="lc-form-grid">
        {cafPR(h, 'ca-lot-sf', 'Lot Size (sq. ft.)', '', '', false)}
        {vaf(h, 'ca-lot-src', 'Source of Lot Size', '', false, 'select', ['-- Select --', 'Vendor Enhanced', 'Assessor', 'Other', 'Owner', 'Estimated'])}
        {cafPR(h, 'ca-lot-dim', 'Lot Dimensions', '', '', false)}
        {vaf(h, 'ca-lot-dim-src', 'Source of Lot Dimensions', '', false, 'select', ['-- Select --', 'Vendor Enhanced', 'Assessor', 'Other', 'Owner'])}
        {cafPR(h, 'ca-zoning', 'Zoning', '', '', false)}
        {caCheck(h, 'ca-lease-type', 'Land Lease Type', ['Fee', 'Full', 'Gross', 'Lease', 'Month to Month', 'Net', 'Other'])}
        {vaf(h, 'ca-lease-amt', 'Land Lease Amount Per Year ($)', '', false, 'number')}
        {vaf(h, 'ca-lease-exp', 'Land Lease Expiration Date', '', false, 'date')}
        {cafPR(h, 'ca-acreage', 'Lot Acreage', '', '', false)}
        {vaf(h, 'ca-price-acre', 'Price Per Acre ($)', '', false, 'number')}
        {vaf(h, 'ca-inclusions', 'Inclusions', '', false, 'textarea', '', '0/250 characters')}
        {caRadio(h, 'ca-horse', 'Horse Property', ['Yes', 'No'], 'No', false)}
        {caRadio(h, 'ca-lease-purch', 'Land Lease Purchase', ['Yes', 'No'], 'No', false)}
        {caRadio(h, 'ca-addl-parcel', 'Additional Parcel', ['Yes', 'No'], 'No', false)}
        {caCheck(h, 'ca-lot-desc', 'Lot Description', ['2-4 Lots', '5+ Lots', 'Agricultural', 'Curbs', 'Exterior Security Lights', 'Farm', 'Gated with Guard', 'Gutters', 'Horse Property', 'Landscaped', 'Lawn', 'Near Public Transit', 'On Golf Course', 'Rectangular Lot', 'Sprinklers In Front', 'Sprinklers In Rear', 'Walkstreet', 'Yard'])}
      </div>
    </fieldset>
  );
}

export function CaInterior({ h }) {
  return (
    <fieldset>
      <legend>Interior Features</legend>
      <div className="lc-form-grid">
        {vaf(h, 'ca-fireplaces', 'No. of Fireplaces', '', false, 'number')}
        {caRadio(h, 'ca-furnished', 'Furnished', ['Both', 'Furnished', 'UnFurnished'], '', false)}
        {caCheck(h, 'ca-fireplace', 'Fireplace Features', ['Bath', 'Blower Fan', 'Bonus Room', 'Den', 'Decorative', 'Dining', 'Electric', 'Exterior', 'Fire Pit', 'Free Standing', 'Game Room', 'Gas', 'Gas and Wood', 'Great Room', 'Guest House', 'Heatilator', 'Kitchen', 'Library', 'Living Room', 'Master Bedroom', 'None', 'Other', 'Raised Hearth', 'Two Way'])}
        {caCheck(h, 'ca-bed-feat', 'Bedroom Features', ['2 Primary Bedrooms', 'All Bedrooms Down', 'All Bedrooms Up', 'Converted Bedroom', 'Dressing Area', 'Ground Floor Primary', 'Main Floor Bedroom', 'Main Floor Primary Bedroom', 'Multi-Level Bedroom', 'Primary Bedroom', 'Primary Retreat', 'Primary Suite', 'WalkInCloset'])}
        {caCheck(h, 'ca-bath-feat', 'Bathroom Features', ['Bidet', 'Double Sinks In Primary Bath', 'Hollywood Bath', 'Linen Closet/Storage', 'Low Flow Toilet', 'Remodeled', 'Separate Tub and Shower', 'Shower in Tub', 'Soaking Tub', 'Split Bath', 'Steam Shower', 'Tile Counters', 'Vanity Area'])}
        {caCheck(h, 'ca-kitchen', 'Kitchen Features', ['Ceramic Counters', 'Gourmet Kitchen', 'Granite Counters', 'Greenhouse Window', 'Island', 'Kitchenette', 'Laminate Counters', 'Limestone Counters', 'Marble Counters', 'Open to Family Room', 'Pantry', 'Quartz Counters', 'Remodeled', 'Skylight(s)', 'Stone Counters', 'Tile Counters'])}
      </div>
    </fieldset>
  );
}

export function CaExterior({ h }) {
  return (
    <fieldset>
      <legend>Exterior Features</legend>
      <div className="lc-form-grid">
        {caCheck(h, 'ca-exterior', 'Building Exterior / Siding', ['Adobe', 'Aluminum', 'Asbestos', 'Asphalt', 'Block', 'Brick', 'Brick and Wood', 'Brick/Veneer', 'Cement Board', 'Clapboard', 'Combination', 'Concrete', 'Detached/No Common Walls', 'Fiber Cement', 'Fiberglass', 'Flagstone', 'Frame', 'Glass', 'Hard Coat Stucco', 'Hardee Plank', 'Lap', 'Log', 'Manufactured Home', 'Other', 'Plaster', 'Shingle', 'Stucco', 'Wood', 'Wood Siding'])}
        {caCheck(h, 'ca-entry', 'Entry Location', ['Elevator', 'Foyer', 'Ground Floor', 'Living Room', 'Main Level', 'Other', 'Penthouse', 'Top Level'])}
        {caCheck(h, 'ca-foundation', 'Foundation Details', ['None', 'Combination Foundation', 'Concrete Slab', 'FHA Approved', 'Pier Jacks', 'Pillar/Post/Pier', 'Raised', 'Slab'])}
        {caCheck(h, 'ca-pool', 'Pool', ['None', 'Association Pool', 'Black Bottom', 'Community', 'Diving Board', 'Exercise Pool', 'Fenced', 'Fiberglass', 'Filtered', 'Filtered Only No Heat', 'Gunite', 'Heated And Filtered', 'Heated with Electricity', 'Heated with Gas', 'Heated with Propane', 'In Ground', 'Indoor', 'Lap Pool', 'Negative Edge/Infinity Pool', 'No Permits', 'Other', 'Pool Cover', 'Private', 'Room For', 'Safety Fence', 'Salt/Saline', 'Solar Heat', 'Space Heat Passive', 'Tile', 'Vinyl', 'Waterfall'])}
        {caCheck(h, 'ca-patio', 'Patio / Deck', ['Balcony', 'Brick', 'Concrete Slab', 'Covered', 'Covered Porch', 'Lanai', 'Living Room Balcony', 'Living Room Deck Attached', 'Other - See Remarks', 'Patio Open', 'Rock/Stone', 'Roof Top Deck', 'Screened Patio', 'Screened Porch', 'Slab', 'Wrap Around'])}
        {caCheck(h, 'ca-structures', 'Other Structures', ['None', 'Accessory Bldgs', 'Airplane Hangar', 'Arena', 'Barn', 'Barn/Stable', 'Cabana', 'Corral(s)', 'Gazebo', 'GreenHouse', 'GuestHouse', 'Other', 'Pool House', 'Shed', 'Stall(s)'])}
        {caCheck(h, 'ca-listing-cond', 'Special Listing Conditions', ['Available Date', 'Bank Owned', 'Bankruptcy', 'Beach Rights', 'Beverly Hills Adjacent', 'Beverlywood Adjacent', 'Builder/Developer', 'Conversion', 'Court Approval', 'Current Use Res Inc', 'Current Use SFR', 'Disabled Access', 'Exchange', 'Fannie Mae', 'Foreclosure', 'Freddie Mac', 'Furnished', 'Granite', 'Hancock Park Adjacent', 'Historical', 'Home Protection Plan', 'Investor', 'Lease Option', 'No Disclosure', 'Probate', 'REO', 'Short Sale', 'Standard', 'Trust'])}
      </div>
    </fieldset>
  );
}

export function CaRemarks({ h }) {
  return (
    <fieldset>
      <legend>Remarks</legend>
      <div className="lc-form-grid">
        <div className="lc-field lc-field-full"><label>{'Marketing Remarks '}<span style={{ color: '#d2452f' }}>*</span></label>{' '}<textarea id="caf-mktg-remarks" className="lc-rein-textarea" style={{ minHeight: '120px' }} maxLength="4000" placeholder="Enter public marketing description (4,000 characters max)..." onInput={(event) => h.caMktgCount(event.currentTarget.value.length)}></textarea>{' '}<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}><span style={{ fontSize: '11px', color: 'var(--v-muted)' }}>Disclaimer: Do not include contact information, fair housing violations, or discriminatory language.</span>{' '}<span className="rein-charcount" id="caf-mktg-cnt">{h.f().mktg + ' / 4000'}</span></div></div>
        <div className="lc-field lc-field-full"><label>Agent Remarks</label>{' '}<textarea id="caf-agent-remarks" className="lc-rein-textarea" style={{ minHeight: '90px' }} placeholder="Internal notes for cooperating agents (not shown to public)..."></textarea>{' '}<span style={{ fontSize: '11px', color: 'var(--v-muted)' }}>Disclaimer: Do not include commission information that violates MLS policy.</span></div>
      </div>
    </fieldset>
  );
}

export function CaParking({ h }) {
  return (
    <fieldset>
      <legend>Parking</legend>
      <div className="lc-form-grid">
        {cafPR(h, 'ca-park-total', 'Total No. of Parking Spaces', '', '', false)}
        {vaf(h, 'ca-park-covered', 'No. of Covered Parking Spaces', '', false, 'number')}
        {vaf(h, 'ca-park-uncovered', 'No. of Uncovered Parking Spaces', '', false, 'number')}
        {vaf(h, 'ca-park-garage', 'No. of Garage Spaces', '', false, 'number')}
        {vaf(h, 'ca-park-carport', 'No. of Carport Spaces', '', false, 'number')}
        {vaf(h, 'ca-park-remote', 'No. of Remote Spaces', '', false, 'number')}
        {vaf(h, 'ca-rv-dim', 'RV Access Dimensions', '', false, 'text')}
        {caCheck(h, 'ca-park-feat', 'Parking Features', ['None', 'Above Street Level', 'Air Conditioned Garage', 'Assigned', 'Attached', 'Auto Driveway Gate', 'Boat', 'Built-In Storage', 'Carport', 'Carport Attached', 'Carport Detached', 'Circular Driveway', 'Community Garage', 'Controlled Entrance', 'Converted Garage', 'Covered Parking', 'Deck(s)', 'Detached', 'Direct Entrance', 'Door Opener', 'Driveway', 'Driveway - Brick', 'Driveway - Combination', 'Driveway - Concrete', 'Driveway - Gravel', 'Driveway - Pavers', 'Driveway - Unpaved', 'Electric Vehicle Charging Station(s)', 'Gated', 'Guest', 'Off Street', 'On Street', 'Parking Space', 'Private', 'Public', 'RV Access/Parking', 'RV Garage', 'RV Gated', 'Semi-Attached', 'Side By Side', 'Street', 'Subterranean', 'Tandem Garage', 'Uncovered', 'Underground', 'Valet'])}
      </div>
    </fieldset>
  );
}

export function CaCommunity({ h }) {
  return (
    <fieldset>
      <legend>Community / Development</legend>
      <div className="lc-form-grid">
        {caRadio(h, 'ca-hoa', 'Homeowners Association', ['Yes', 'No'], 'No', true)}
        {vaf(h, 'ca-hoa-fee1', 'HOA Fee 1 (HOD) ($)', '', false, 'number')}
        {caRadio(h, 'ca-hoa-freq1', 'HOA Fee 1 Frequency', ['Annually', 'Monthly', 'Quarterly', 'Semi-Annually'], '', false)}
        {vaf(h, 'ca-hoa-fee2', 'HOA Fee 2 ($)', '', false, 'number')}
        {caRadio(h, 'ca-hoa-freq2', 'HOA Fee 2 Frequency', ['Annually', 'Monthly', 'Quarterly', 'Semi-Annually'], '', false)}
        {vaf(h, 'ca-hoa-total', 'Total Monthly HOA Fees ($)', '', false, 'number')}
        {caRadio(h, 'ca-rental', 'Rental Restrictions', ['Yes', 'No'], '', false)}
        {caRadio(h, 'ca-str', 'Short Term Rental', ['Yes', 'No', 'Unknown'], '', false)}
        {caCheck(h, 'ca-str-dur', 'Short Term Rental Duration', ['Annually', 'Monthly', 'Other - Call Listing Agent', 'Weekly'])}
        {caRadio(h, 'ca-mello', 'Tax Mello-Roos', ['Yes', 'No', 'Unknown'], '', false)}
        {caRadio(h, 'ca-senior', 'Senior Community', ['Yes', 'No'], 'No', false)}
        {vaf(h, 'ca-water-dist', 'Water District', '', false, 'text')}
        {vaf(h, 'ca-assoc-name', 'Complex / Association Name', '', false, 'text')}
        {vaf(h, 'ca-assoc-phone', 'Complex / Association Phone', '', false, 'text')}
        {caCheck(h, 'ca-pets', 'Pet Rules', ['Assoc Pet Rules', 'Call for Rules', 'Permitted Types', 'Pets Not Permitted', 'Pets Permitted', 'Submit Pets', 'Weight Limit'])}
        {caCheck(h, 'ca-amenities', 'Association Amenities', ['None', 'Assoc Barbecue', 'Assoc Maintains Landscape', 'Assoc Pet Rules', 'Banquet', 'Basketball Court', 'Biking Trails', 'Billiard Room', 'Bocce Ball Court', 'Card Room', 'Clubhouse', 'Common RV Parking', 'Concierge', 'Conference', 'Controlled Access', 'Dock', 'Elevator', 'Exercise Room', 'Extra Storage', 'Fire Pit', 'Fitness Center', 'Gated Community', 'Gated Community Guard', 'Golf Course', 'Guest Parking', 'Hiking Trails', 'Hot Water', 'Jogging Track', 'Meeting Room', 'Onsite Property Mgmt', 'Other Courts', 'Outdoor Cooking Area', 'Pet Rules', 'Pickleball', 'Picnic Area', 'Playground', 'Pool', 'Racquetball', 'Recreation Room', 'Sauna', 'Security', 'Spa/Hot Tub', 'Sport Court', 'Tennis Court(s)', 'Trail(s)'])}
        {caCheck(h, 'ca-fees-incl', 'Association Fees Include', ['Alarm System', 'Building and Grounds', 'Cable TV', 'Clubhouse', 'Earthquake Insurance', 'Electricity', 'Gas', 'Maintenance Paid', 'On Site Security', 'Sewer Paid', 'Trash Paid', 'Utilities Paid', 'Water and Sewer Paid', 'Water Paid'])}
      </div>
    </fieldset>
  );
}

export function CaAdu({ h }) {
  return (
    <fieldset>
      <legend>Accessory Dwelling Unit (ADU)</legend>
      <div className="lc-form-grid">
        <div className="lc-field"><label>ADU Present</label><div className="ca-radio-group"><label className="ca-radio-opt"><input type="radio" name="caf-ca-adu-present" value="Yes" onClick={() => h.caAduShow(true)} />{' Yes'}</label>{' '}<label className="ca-radio-opt"><input type="radio" name="caf-ca-adu-present" value="No" defaultChecked onClick={() => h.caAduShow(false)} />{' No'}</label></div></div>
        <div className="lc-field lc-field-full" id="ca-adu-detail" style={{ display: h.f().adu ? '' : 'none' }}><label style={{ marginBottom: '10px', display: 'block' }}>ADU #1 Details</label>{' '}<div style={{ overflowX: 'auto' }}>
            <table className="ca-adu-table">
              <thead>
                <tr>
                  <th>Attached</th>
                  <th>Type</th>
                  <th>Occupied</th>
                  <th>Separate Address</th>
                  <th>Parking</th>
                  <th>Rented</th>
                  <th>Rent Amount ($)</th>
                  <th>Rent Until Date</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><select><option>Yes</option><option>No</option></select></td>
                  <td><input type="text" placeholder="Type" /></td>
                  <td><select><option>Owner</option><option>Tenant</option><option>Vacant</option></select></td>
                  <td><input type="text" placeholder="Address" /></td>
                  <td><select><option>Yes</option><option>No</option></select></td>
                  <td><select><option>Yes</option><option>No</option></select></td>
                  <td><input type="number" placeholder="0.00" /></td>
                  <td><input type="date" /></td>
                </tr>
              </tbody>
            </table>
          </div><div style={{ overflowX: 'auto', marginTop: '10px' }}>
            <table className="ca-adu-table">
              <thead>
                <tr>
                  <th>Entry Level</th>
                  <th>Levels</th>
                  <th>Kitchen Features</th>
                  <th>Bedrooms</th>
                  <th>Bathrooms</th>
                  <th>Year Built</th>
                  <th>Yr Built/Src</th>
                  <th>Living Area (sq. ft.)</th>
                  <th>Living Area/Src</th>
                  <th>Gas Meter</th>
                  <th>Water Meter</th>
                  <th>Electric Meter</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><input type="number" placeholder="1" /></td>
                  <td><input type="number" placeholder="1" /></td>
                  <td><input type="text" placeholder="Features" /></td>
                  <td><input type="number" /></td>
                  <td><input type="number" /></td>
                  <td><input type="number" placeholder="YYYY" /></td>
                  <td><input type="text" placeholder="Source" /></td>
                  <td><input type="number" /></td>
                  <td><input type="text" placeholder="Source" /></td>
                  <td><select><option>Separate</option><option>Shared</option></select></td>
                  <td><select><option>Separate</option><option>Shared</option></select></td>
                  <td><select><option>Separate</option><option>Shared</option></select></td>
                </tr>
              </tbody>
            </table>
          </div>{' '}<button type="button" className="ca-change-btn" style={{ marginTop: '8px' }}>+ Add another ADU</button></div>
      </div>
    </fieldset>
  );
}
