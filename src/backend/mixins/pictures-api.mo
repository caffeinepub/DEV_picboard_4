import List "mo:core/List";
import AccessControl "mo:caffeineai-authorization/access-control";
import Storage "mo:caffeineai-object-storage/Storage";
import Types "../types/common";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import PicturesLib "../lib/pictures";

mixin (
  accessControlState : AccessControl.AccessControlState,
  pictures : List.List<Types.Picture>,
  state : { var nextPictureId : Nat },
) {
  /// Add a picture to the board. Caller must be an authenticated user.
  public shared ({ caller }) func addPicture(
    objectId : Storage.ExternalBlob,
    filename : Text,
  ) : async Types.Picture {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: must be logged in to add pictures");
    };
    PicturesLib.addPicture(pictures, state, caller, objectId, filename, Time.now());
  };

  /// List all pictures sorted by upload date descending.
  public query func listPictures() : async [Types.Picture] {
    PicturesLib.listPictures(pictures);
  };

  /// Delete a picture by id. Only the uploader may delete their own picture.
  public shared ({ caller }) func deletePicture(id : Nat) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: must be logged in to delete pictures");
    };
    PicturesLib.deletePicture(pictures, id, caller);
  };
};
