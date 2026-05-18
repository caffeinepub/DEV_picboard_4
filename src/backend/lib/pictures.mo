import List "mo:core/List";
import Array "mo:core/Array";
import Int "mo:core/Int";
import Runtime "mo:core/Runtime";
import Storage "mo:caffeineai-object-storage/Storage";
import Types "../types/common";

module {
  /// Add a new picture to the list and return it.
  public func addPicture(
    pictures : List.List<Types.Picture>,
    state : { var nextPictureId : Nat },
    uploader : Types.UserId,
    objectId : Storage.ExternalBlob,
    filename : Text,
    uploadedAt : Types.Timestamp,
  ) : Types.Picture {
    let id = state.nextPictureId;
    state.nextPictureId += 1;
    let picture : Types.Picture = { id; objectId; uploader; uploadedAt; filename };
    pictures.add(picture);
    picture;
  };

  /// Return all pictures sorted by uploadedAt descending.
  public func listPictures(
    pictures : List.List<Types.Picture>,
  ) : [Types.Picture] {
    let arr = pictures.toArray();
    arr.sort(func(a, b) = Int.compare(b.uploadedAt, a.uploadedAt));
  };

  /// Delete a picture by id. Traps if caller is not the uploader.
  public func deletePicture(
    pictures : List.List<Types.Picture>,
    id : Nat,
    caller : Types.UserId,
  ) : () {
    let found = switch (pictures.find(func(p) { p.id == id })) {
      case (?p) p;
      case null Runtime.trap("Picture not found");
    };
    if (found.uploader != caller) {
      Runtime.trap("Unauthorized: only the uploader may delete this picture");
    };
    let filtered = pictures.filter(func(p) { p.id != id });
    pictures.clear();
    pictures.append(filtered);
  };
};
