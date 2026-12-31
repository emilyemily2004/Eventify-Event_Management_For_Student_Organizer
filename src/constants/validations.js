export const MIN_TITLE_LENGTH = 3;
export const MAX_CAPACITY = 5000;
export const MAX_POINTS = 50;

export function validateEventForm({
  title,
  category,
  venue,
  capacity,
  start_date,
  end_date,
  start_time,
  end_time,
  awardPoints,
  points,
  pointComponent,
  agenda,
  isEdit = false,
}) {
  const errors = {};

  if (!title || !title.trim()) {
    errors.title = "Title is required.";
  } else if (title.trim().length < MIN_TITLE_LENGTH) {
    errors.title = `Title must be at least ${MIN_TITLE_LENGTH} characters.`;
  }

  if (!category) {
    errors.category = "Please select a category.";
  }

  if (!venue) {
    errors.venue = "Please select a venue.";
  }

  if (!capacity || !capacity.trim()) {
    errors.capacity = "Capacity is required.";
  } else {
    const capNum = parseInt(capacity, 10);
    if (!Number.isInteger(capNum) || capNum <= 0) {
      errors.capacity = "Capacity must be a positive whole number.";
    } else if (capNum > MAX_CAPACITY) {
      errors.capacity = `Capacity seems unrealistically high (max ${MAX_CAPACITY}).`;
    }
  }

  if (!start_date) {
    errors.start_date = "Start date is required.";
  }
  if (!end_date) {
    errors.end_date = "End date is required.";
  }
  if (start_date && end_date) {
    const startDay = new Date(start_date).setHours(0, 0, 0, 0);
    const endDay = new Date(end_date).setHours(0, 0, 0, 0);
    if (endDay < startDay) {
      errors.end_date = "End date cannot be before start date.";
    }
    if (!isEdit) {
      const today = new Date().setHours(0, 0, 0, 0);
      if (startDay < today) {
        errors.start_date = "Start date cannot be in the past.";
      }
    }
  }

  if (!start_time) {
    errors.start_time = "Start time is required.";
  }
  if (!end_time) {
    errors.end_time = "End time is required.";
  }
  if (start_time && end_time) {
    const startMinutes = start_time.getHours() * 60 + start_time.getMinutes();
    const endMinutes = end_time.getHours() * 60 + end_time.getMinutes();
    if (endMinutes <= startMinutes) {
      errors.end_time = "End time must be after start time.";
    }
  }

  if (awardPoints) {
    if (!points || !points.trim()) {
      errors.points = "Enter how many points to award.";
    } else {
      const ptsNum = parseInt(points, 10);
      if (!Number.isInteger(ptsNum) || ptsNum <= 0) {
        errors.points = "Points must be a positive whole number.";
      } else if (ptsNum > MAX_POINTS) {
        errors.points = `That's a lot of points — max is ${MAX_POINTS}.`;
      }
    }
    if (!pointComponent) {
      errors.pointComponent =
        "Select which component these points count toward.";
    }
  }

  const incompleteAgendaItem = agenda?.some(
    (item) => !item.time?.trim() || !item.activity?.trim(),
  );
  if (incompleteAgendaItem) {
    errors.agenda = "Fill in or remove any empty agenda rows before saving.";
  }

  return { errors, isValid: Object.keys(errors).length === 0 };
}
